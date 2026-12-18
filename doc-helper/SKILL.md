---
name: "doc-helper"
description: Build Shaw's print-ready PDFs for Claude SMB Workshops in ABA house style, mainly the Day of Show Schedule (DoSS), the parking map ("Getting there" page), and workshop handouts (one-page cheat sheets built from the workshop deck). Use whenever Shaw asks to make, update, regenerate or restyle a DoSS, a parking map, parking instructions, a workshop handout or one-pager, or "the PDF version" of an event doc, or says "make the PDF like last week's". Also use when another workflow (pre-event prep, the team DoSS email) needs one of these PDFs built or refreshed. Not for Claude Docs, slides or emails themselves.
---

# Doc Helper

Shaw's event PDFs follow a fixed house style, and he judges them against last week's version. The job is to reproduce that style exactly with this event's content, not to design something new.

Pick the reference for the piece you're building:

- **DoSS PDF** → `references/doss.md`
- **Parking map** → `references/parking-map.md` (the DoSS's last page is this PDF)
- **Workshop handout** → `references/handout.md`

## Workflow

1. **Find last week's version first.** The newest sent "Tomorrow's Claude Workshop: Day of Show Schedule" email (work Gmail) has the last DoSS PDF attached. Render its pages and look at them before writing anything. It is the style spec; the reference files describe it, the PDF settles disputes.
2. **Content comes from the live source.** The event's DoSS Claude Doc is the source of truth, copied from the [DoSS template](https://claude.ai/artifact/[artifact-id]); no doc yet → start one from the template. Shaw edits it while you work, so re-read it right before each rebuild and carry every change, including role reassignments into the team table.
3. **Build as HTML, print with headless Chrome**, merge extra PDFs with pypdf. Mechanics are in the reference files.
4. **Look at every render before sending.** Render pages to PNG and check: nothing runs off a page, labels readable, images centered. Fix, then send.
5. **Send the PDF with SendUserFile** after each change, with a one-line note of what changed.

## Drive

- Event files go in the event's folder under the Drive events folder (`2026-MM-DD_<city>-claude-workshop`).
- The Drive connector can't replace a file's content. To update: upload the new version, trash the old one, update any links (the DoSS doc's parking link).
- You can't set "anyone with the link" sharing. Tell Shaw to flip it; don't retry.
