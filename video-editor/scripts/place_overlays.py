#!/usr/bin/env python3
"""Place overlays (video, still images, sound effects) as connected clips on an existing FCPXML spine.

Thin emitter — overlay timeline positions are decided upstream by a Claude
sub-agent reading the script + transcript and written to a placements.json:

    {"placements": [
        {"asset": "/abs/path.mp4", "start": 52.3, "duration": 4.0},
        {"asset": "/abs/path.mp4", "start": 78.4},
        ...
    ]}

`start` is the absolute timeline position in seconds. `duration` is optional;
omitted means "use the asset's natural render length" (probed via ffprobe).

The asset's file type decides what is emitted:

- video (.mp4/.mov/...)  -> <asset-clip lane="1">, as above.
- still (.png/.jpg/.tif/.heic) -> <video lane="1" start="3600s">. `duration`
  defaults to 5 s. Optional `position` [x, y] and `scale` (number or [x, y])
  become a static <adjust-transform> — no keyframes, so it stays easy to
  nudge in the inspector. FCP position units: frame height = 100, origin at
  centre, y up. WebP is rejected (Final Cut can't import it; convert to PNG).
- audio (.mp3/.wav/.m4a/.aif) -> <asset-clip lane="-1" audioRole="effects">.
  Optional `in` (source in-point, seconds), `duration`, and `volume` (dB).

    {"asset": "/abs/thumb.png", "start": 659.13, "duration": 5.6,
     "position": [54.7, 0.7], "scale": 0.33},
    {"asset": "/abs/pop.mp3", "start": 659.07, "in": 0.5, "duration": 0.4, "volume": -8}

`lane` overrides the default lane for any kind.

For each placement this script: finds the primary spine clip containing
`start`, computes the local source-time offset, and inserts a connected
<asset-clip lane="1"> nested inside that host clip in DTD-correct position
(before any audio-channel-source / filter / metadata children). Adds a
<format> resource for any overlay shape that differs from the spine.

No phrase matching, no kind-based offset arithmetic — those are upstream of
this script.
"""
import argparse, json, subprocess, urllib.parse
from pathlib import Path
import xml.etree.ElementTree as ET

# Media suffixes accepted as auto-wrap input (anything else assumed to be FCPXML).
MEDIA_SUFFIXES = {".mp4", ".mov", ".mkv", ".m4v"}
IMAGE_SUFFIXES = {".png", ".jpg", ".jpeg", ".tif", ".tiff", ".heic"}
AUDIO_SUFFIXES = {".mp3", ".wav", ".m4a", ".aif", ".aiff"}
DEFAULT_STILL_DURATION_S = 5.0
STILL_START = "3600s"   # FCP's conventional in-point for a still image clip


def asset_kind(path: Path) -> str:
    suf = path.suffix.lower()
    if suf == ".webp":
        raise SystemExit(f"{path.name}: Final Cut can't import WebP — convert to PNG first "
                         f"(sips -s format png in.webp --out out.png)")
    if suf in IMAGE_SUFFIXES:
        return "image"
    if suf in AUDIO_SUFFIXES:
        return "audio"
    return "video"


def ffprobe_image(path: Path):
    """Return (width, height) of a still image."""
    out = subprocess.check_output([
        "ffprobe", "-v", "error", "-select_streams", "v:0",
        "-show_entries", "stream=width,height", "-of", "json", str(path)])
    s = json.loads(out)["streams"][0]
    return int(s["width"]), int(s["height"])


def ffprobe_audio(path: Path):
    """Return (duration_s, sample_rate, channels) of an audio file."""
    out = subprocess.check_output([
        "ffprobe", "-v", "error", "-select_streams", "a:0",
        "-show_entries", "stream=sample_rate,channels",
        "-show_entries", "format=duration", "-of", "json", str(path)])
    j = json.loads(out)
    s = j["streams"][0]
    return float(j["format"]["duration"]), int(s["sample_rate"]), int(s["channels"])


def pair(v):
    """Format a transform value: 0.33 -> '0.33 0.33', [54.7, 0.7] -> '54.7 0.7'."""
    if isinstance(v, (int, float)):
        return f"{v:g} {v:g}"
    return f"{v[0]:g} {v[1]:g}"


def parse_rational(s: str) -> float:
    s = s.rstrip("s")
    if "/" in s:
        n, d = s.split("/")
        return int(n) / int(d)
    return float(s)


def to_frame_str(seconds: float, num: int, den: int) -> str:
    if seconds <= 0:
        return "0s"
    frames = round(seconds * den / num)
    return f"{frames * num}/{den}s"


def ffprobe(path: Path):
    """Return (duration_s, width, height, fps_num, fps_den)."""
    out = subprocess.check_output([
        "ffprobe", "-v", "error", "-select_streams", "v:0",
        "-show_entries", "stream=width,height,r_frame_rate",
        "-show_entries", "format=duration",
        "-of", "json", str(path),
    ])
    j = json.loads(out)
    s = j["streams"][0]
    dur = float(j["format"]["duration"])
    num, den = (int(x) for x in s["r_frame_rate"].split("/"))
    return dur, int(s["width"]), int(s["height"]), num, den


# DTD: <asset-clip> storyline children (group 4) must precede group 5 tags below.
TRAILING_TAGS = {"audio-channel-source", "audio", "filter-video", "filter-audio",
                 "metadata", "marker"}


def wrap_media_as_fcpxml(media: Path) -> ET.ElementTree:
    """Build an in-memory single-spine FCPXML wrapping a flat media file.

    Used when the caller wants to place overlays against a rendered MP4 rather
    than an upstream FCPXML — typical when the editor handed us a flat cut, or
    the cut FCPXML and its render have drifted apart.

    All frame-aligned rationals (sequence + asset + spine clip durations) come
    from to_frame_str — no string-interpolated numerators. Hand-authoring an
    FCPXML wrapper is a typo trap: a single-digit slip in `<numerator>/<den>s`
    drifts the project by sub-second amounts that look correct but misalign
    every overlay placement. Going through code makes the typo class impossible.
    """
    dur_s, w, h, fps_num, fps_den = ffprobe(media)
    # FCPXML uses frame DURATION (1/fps), not frame rate, in rationals.
    # frame_duration_num = fps_den, frame_duration_den = fps_num.
    fd_num, fd_den = fps_den, fps_num
    dur_str = to_frame_str(dur_s, fd_num, fd_den)
    src_url = "file://" + urllib.parse.quote(str(media.resolve()), safe="/:")

    fcpxml = ET.Element("fcpxml", {"version": "1.11"})
    resources = ET.SubElement(fcpxml, "resources")
    ET.SubElement(resources, "format", {
        "id": "r1",
        "name": f"FFVideoFormat{h}p{fps_num//fps_den}",
        "width": str(w), "height": str(h),
        "frameDuration": f"{fd_num}/{fd_den}s",
    })
    asset = ET.SubElement(resources, "asset", {
        "id": "r2", "name": media.stem,
        "start": "0s", "duration": dur_str,
        "hasVideo": "1", "hasAudio": "1",
        "format": "r1",
        "audioSources": "1", "audioChannels": "2",
    })
    ET.SubElement(asset, "media-rep", {"kind": "original-media", "src": src_url})

    library = ET.SubElement(fcpxml, "library")
    event = ET.SubElement(library, "event", {"name": media.stem})
    project = ET.SubElement(event, "project", {"name": media.stem})
    sequence = ET.SubElement(project, "sequence", {
        "format": "r1", "duration": dur_str,
        "tcStart": "0s", "tcFormat": "NDF",
    })
    spine = ET.SubElement(sequence, "spine")
    ET.SubElement(spine, "asset-clip", {
        "ref": "r2", "offset": "0s", "name": media.stem,
        "duration": dur_str, "start": "0s", "tcFormat": "NDF",
    })
    return ET.ElementTree(fcpxml)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("source", type=Path,
                    help="existing FCPXML, or a flat media file (.mp4/.mov/.mkv/.m4v) "
                         "to auto-wrap as a single-spine sequence")
    ap.add_argument("placements", type=Path, help="placements.json")
    ap.add_argument("-o", "--output", type=Path, required=True)
    args = ap.parse_args()

    if args.source.suffix.lower() in MEDIA_SUFFIXES:
        print(f"wrapping {args.source.name} as single-spine sequence")
        tree = wrap_media_as_fcpxml(args.source)
    else:
        tree = ET.parse(args.source)
    root = tree.getroot()
    spine = root.find(".//spine")
    spine_clips = list(spine.findall("asset-clip"))

    # Sequence frame grid (for timeline offsets/durations)
    seq = root.find(".//sequence")
    seq_fmt = root.find(f".//format[@id='{seq.attrib['format']}']")
    seq_num, seq_den = (int(x) for x in seq_fmt.attrib["frameDuration"].rstrip("s").split("/"))

    placements = json.load(open(args.placements))["placements"]

    # Probe each asset and resolve duration default
    resolved = []
    for p in placements:
        path = Path(p["asset"])
        kind = asset_kind(path)
        r = {"path": path, "start": float(p["start"]), "kind": kind, "spec": p}
        if kind == "image":
            r["w"], r["h"] = ffprobe_image(path)
            tl_dur = p.get("duration", DEFAULT_STILL_DURATION_S)
        elif kind == "audio":
            r["asset_render_dur"], r["rate"], r["channels"] = ffprobe_audio(path)
            tl_dur = p.get("duration", r["asset_render_dur"] - float(p.get("in", 0.0)))
        else:
            dur_s, w, h, fps_num, fps_den = ffprobe(path)
            tl_dur = p.get("duration", dur_s)
            r.update({"asset_render_dur": dur_s, "w": w, "h": h,
                      "fps_num": fps_num, "fps_den": fps_den})
        r["duration"] = float(tl_dur)
        resolved.append(r)
        print(f"  {path.name:42s} tl={p['start']:7.2f}s dur={tl_dur:.2f}s  [{kind}]")

    # Allocate resource IDs, declaring one <format> per unique shape
    resources = root.find("resources")
    existing_ids = {el.attrib["id"] for el in resources}
    def next_rid(start=10):
        i = start
        while f"r{i}" in existing_ids:
            i += 1
        existing_ids.add(f"r{i}")
        return f"r{i}"

    fmt_by_shape = {}
    for p in resolved:
        if p["kind"] == "audio":
            continue
        if p["kind"] == "image":
            key = (p["w"], p["h"], "still")
            if key not in fmt_by_shape:
                fid = next_rid()
                fmt_by_shape[key] = fid
                ET.SubElement(resources, "format", {
                    "id": fid, "name": "FFVideoFormatRateUndefined",
                    "width": str(p["w"]), "height": str(p["h"]),
                    "colorSpace": "1-13-1",
                })
            p["fid"] = fmt_by_shape[key]
            continue
        key = (p["w"], p["h"], p["fps_num"], p["fps_den"])
        p["fid"] = None
        if key not in fmt_by_shape:
            fid = next_rid()
            fmt_by_shape[key] = fid
            ET.SubElement(resources, "format", {
                "id": fid,
                "name": f"FFVideoFormat{p['h']}p{p['fps_num']//p['fps_den']}",
                "frameDuration": f"{p['fps_den'] * 100}/{p['fps_num'] * 100}s",
                "width": str(p["w"]),
                "height": str(p["h"]),
                "colorSpace": "1-1-1 (Rec. 709)",
            })

    # Add <asset> resources
    rid_by_path = {}
    for p in resolved:
        if str(p["path"]) in rid_by_path:          # same file placed twice -> one asset
            p["rid"] = rid_by_path[str(p["path"])]
            continue
        p["rid"] = rid_by_path[str(p["path"])] = next_rid()
        src_url = "file://" + urllib.parse.quote(str(p["path"]), safe="/:")
        if p["kind"] == "image":
            asset_el = ET.SubElement(resources, "asset", {
                "id": p["rid"], "name": p["path"].stem, "start": "0s", "duration": "0s",
                "hasVideo": "1", "format": p["fid"], "videoSources": "1",
            })
            ET.SubElement(asset_el, "media-rep", {"kind": "original-media", "src": src_url})
            continue
        if p["kind"] == "audio":
            asset_el = ET.SubElement(resources, "asset", {
                "id": p["rid"], "name": p["path"].stem, "start": "0s",
                "duration": f"{round(p['asset_render_dur'] * p['rate'])}/{p['rate']}s",
                "hasAudio": "1", "audioSources": "1",
                "audioChannels": str(p["channels"]), "audioRate": str(p["rate"]),
            })
            ET.SubElement(asset_el, "media-rep", {"kind": "original-media", "src": src_url})
            continue
        fid = fmt_by_shape[(p["w"], p["h"], p["fps_num"], p["fps_den"])]
        asset_dur = to_frame_str(p["asset_render_dur"], p["fps_den"] * 100, p["fps_num"] * 100)
        asset_el = ET.SubElement(resources, "asset", {
            "id": p["rid"], "name": p["path"].stem,
            "start": "0s", "duration": asset_dur,
            "hasVideo": "1", "format": fid,
            "videoSources": "1", "hasAudio": "0",
        })
        ET.SubElement(asset_el, "media-rep", {
            "kind": "original-media", "src": src_url,
        })

    # Nest each overlay inside the host primary spine clip containing its start
    for p in resolved:
        host, host_o, host_s = None, None, None
        for clip in spine_clips:
            o = parse_rational(clip.attrib["offset"])
            d = parse_rational(clip.attrib["duration"])
            if o <= p["start"] < o + d:
                host = clip
                host_o = o
                host_s = parse_rational(clip.attrib["start"])
                break
        if host is None:
            host = min(spine_clips,
                       key=lambda c: abs(parse_rational(c.attrib["offset"]) - p["start"]))
            host_o = parse_rational(host.attrib["offset"])
            host_s = parse_rational(host.attrib["start"])
            print(f"  !! no host clip contains tl={p['start']:.2f}s; using nearest "
                  f"({host.attrib.get('name','?')})")

        local_off = host_s + (p["start"] - host_o)
        spec = p["spec"]
        common = {
            "offset": to_frame_str(local_off, seq_num, seq_den),
            "name": p["path"].stem,
            "duration": to_frame_str(p["duration"], seq_num, seq_den),
        }
        if p["kind"] == "image":
            overlay_el = ET.Element("video", {
                "ref": p["rid"], "lane": str(spec.get("lane", 1)),
                "start": STILL_START, **common})
            xf = {}
            if "position" in spec:
                xf["position"] = pair(spec["position"])
            if "scale" in spec:
                xf["scale"] = pair(spec["scale"])
            if xf:
                ET.SubElement(overlay_el, "adjust-transform", xf)
        elif p["kind"] == "audio":
            overlay_el = ET.Element("asset-clip", {
                "ref": p["rid"], "lane": str(spec.get("lane", -1)),
                "start": to_frame_str(float(spec.get("in", 0.0)), seq_num, seq_den),
                "audioRole": "effects", **common})
            if "volume" in spec:
                ET.SubElement(overlay_el, "adjust-volume", {"amount": f"{spec['volume']:g}dB"})
        else:
            overlay_el = ET.Element("asset-clip", {
                "ref": p["rid"], "lane": str(spec.get("lane", 1)),
                "start": "0s", **common,
                "format": fmt_by_shape[(p["w"], p["h"], p["fps_num"], p["fps_den"])],
            })
        insert_at = len(list(host))
        for i, ch in enumerate(list(host)):
            if ch.tag in TRAILING_TAGS:
                insert_at = i
                break
        host.insert(insert_at, overlay_el)

    # Rename the project to the output stem. A project exported from a Final Cut
    # library carries a uid; drop it so the import lands as a new project instead
    # of colliding with the one it was exported from. An event that carries a uid
    # is a real library event — leave it alone so the project imports into it.
    out_name = args.output.stem
    project = root.find(".//project")
    if project is not None:
        project.attrib["name"] = out_name
        project.attrib.pop("uid", None)
    event = root.find(".//event")
    if event is not None and "uid" not in event.attrib:
        event.attrib["name"] = out_name

    ET.indent(tree, space="    ")
    body = ET.tostring(root, encoding="unicode")
    args.output.write_text(
        '<?xml version="1.0" encoding="UTF-8"?>\n<!DOCTYPE fcpxml>\n\n' + body + "\n"
    )
    print(f"\nwrote {args.output} with {len(resolved)} overlay clip(s) "
          f"(project='{out_name}')")


if __name__ == "__main__":
    main()
