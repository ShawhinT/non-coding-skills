# Previous-video thumbnail pop-ins

When Shaw refers the viewer to an earlier video, that video's thumbnail pops onto the screen with a pop sound. He places these in the final edit; this is how he does it (taken from his own adjustments to the agent-skills final, 2026-11-15).

## Which moments get one

Only a spoken callout of a previous video: "I talked about this in a previous video", "I walked through it in a previous video, which I'll link on the screen". A topic that merely has an older video about it does not qualify. On the agent-skills edit he supplied three thumbnails with rough timestamps, then removed the one at a spot with no callout. If a requested timestamp has no callout in the transcript, place it anyway and say so; it is his call to drop it.

## Timing

The thumbnail appears on the word "video" in the callout, at that word's start. His placements landed within a few frames of it. The timestamps he gives ("11:00") are rough pointers to the sentence; find the word in the transcript and translate to timeline time through the spine. Hold about 5 to 6 seconds.

## Look and placement

- **The plain image, nothing added.** No rounded card, border, shadow, scale-in or fade keyframes. He adjusts position and size by hand in the inspector, and keyframes or a pre-styled image get in the way. He asked for exactly this after a keyframed version.
- **Scale 0.33** for a 1280x720 thumbnail on a 1080p timeline.
- **Position: the empty right-hand part of the frame**, around mid-height. Look at the frame at that moment and choose the area the slide leaves blank; his two were at `position` about `54 1` and `54 19`. A corner at 0.25 scale was too small and too tucked away.
- Thumbnails often arrive as WebP, which Final Cut can't import. Convert to PNG (`sips -s format png in.webp --out out.png`) and keep the PNG in `2-drafts/<video>/assets/`.

## Pop sound

`~/Documents/_stv/_content/_LFC/YT_assets/sounds/pop_sound.mp3`, one per thumbnail, at -8 dB. The file is 4.6 s with the pop transient at 0.56 s, so use `in: 0.5`, `duration: 0.4` and start it 0.07 s before the thumbnail so the transient lands on the appearance.

## Placement entries

```json
{"placements": [
  {"asset": "/abs/2-drafts/<video>/assets/skills-vs-mcp.png", "start": 659.13, "duration": 5.6, "position": [54.7, 0.7], "scale": 0.33},
  {"asset": "~/Documents/_stv/_content/_LFC/YT_assets/sounds/pop_sound.mp3", "start": 659.06, "in": 0.5, "duration": 0.4, "volume": -8}
]}
```

Emit with `place_overlays.py` from the draft's exported `.fcpxmld` into `3-final/<video>/<video>_final.fcpxml` (Step 8). With only a few callouts and exact word targets, decide the placements in the parent session; a placement sub-agent is for script-driven card and animation sets.

## Reading back his adjustments

After he edits in Final Cut, the changes are only visible once he exports the project (File > Export XML) into `3-final/<video>/`. Read the exported `Info.fcpxml` for his transforms and timings, and expect the cuts themselves to have moved too: recompute anything derived from the timeline, such as description chapter times.
