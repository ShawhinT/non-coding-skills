#!/usr/bin/env python3
"""Verify an assembled EDL against the editors' keep list, word by word.

The chunk editors decide which words survive; the assembler only stitches,
tightens and pads. So the words inside the final EDL must be exactly the words
inside the validated keeps (minus dedup drops). This reports the two ways that
can go wrong:

  leaked — a word in the EDL that no keep covers (a cut word pulled back in)
  lost   — a kept word that is not in the EDL (dropped during assembly)

Exit code 0 when both lists are empty, 1 otherwise. Stdlib only.

Usage:
    verify_edl_words.py <edl.json> <all_segments_validated.json> <transcript.json> \\
        [--dedup-drops <dedup_drops.json>]
"""

import argparse
import json
import sys
from pathlib import Path

EPS = 0.005
DROP_TOL = 0.5  # must match assemble_edl.should_drop


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("edl", type=Path)
    ap.add_argument("validated", type=Path)
    ap.add_argument("transcript", type=Path)
    ap.add_argument("--dedup-drops", type=Path, default=None, dest="dedup_drops")
    args = ap.parse_args()

    edl = json.loads(args.edl.read_text())["segments"]
    keeps = json.loads(args.validated.read_text())
    if isinstance(keeps, dict):
        keeps = keeps["segments"]
    words = json.loads(args.transcript.read_text())["words"]
    drops = []
    if args.dedup_drops and args.dedup_drops.exists():
        drops = [(d["start"], d["end"]) for d in json.loads(args.dedup_drops.read_text())]
    keeps = [k for k in keeps
             if not any(k["start"] >= ds - DROP_TOL and k["end"] <= de + DROP_TOL
                        for ds, de in drops)]

    leaked, lost, n_kept = [], [], 0
    for w in words:
        kept = any(k["start"] - EPS <= w["start"] and w["end"] <= k["end"] + EPS for k in keeps)
        mid = (w["start"] + w["end"]) / 2
        in_edl = any(s["start"] <= mid <= s["end"] for s in edl)
        n_kept += kept
        entry = {"word": w["word"], "start": round(w["start"], 3), "end": round(w["end"], 3)}
        if in_edl and not kept:
            leaked.append(entry)
        elif kept and not in_edl:
            lost.append(entry)

    print(json.dumps({"n_kept_words": n_kept, "n_leaked": len(leaked), "n_lost": len(lost),
                      "leaked": leaked, "lost": lost}, indent=2))
    sys.exit(1 if leaked or lost else 0)


if __name__ == "__main__":
    main()
