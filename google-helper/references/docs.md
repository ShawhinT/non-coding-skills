# Google Docs: publish and format

Quirk numbers refer to the Connector Quirks list in `finding.md`.

## House style

| Element | Value |
|---|---|
| Headings | Manrope, weight 700 |
| Body | Libre Franklin, weight 400 |
| Table header row | fill cerulean `#087ca7`, bold white text |
| Table cells | borders `#c9ccd1` at 0.75pt, 5pt padding, text 10pt (slightly smaller than the body) |
| Table columns | widths shared across the page's text width by how much each column holds |
| Quotes | quote italic at 11pt, attribution regular at 11pt, a blank line between two quotes |
| Byline | the date only, set to the day it is published; no author name |
| "Internal" section | removed before the doc is shared, with the rule above it |

These values are a snapshot of the ABA design system. When the `aba-brand-system` skill is available, its tokens are the authority: use them where they differ, and update this table. They are written out here because this skill also runs where that one isn't loaded, such as Claude Code in the terminal.

## Save something to Drive

Decide the destination format first, because the upload mime type drives the outcome (quirk #7):
1. **A clean, editable Google Doc** (handoffs, briefs, notes Shaw will read/edit in Drive): flatten
   the content to plain text and pass `contentMimeType: 'text/plain'`. Use plain-text structure
   (CAPS headers, indentation, dashes) — Markdown/HTML symbols would otherwise show up literally.
   Confirm the returned `mimeType` is `application/vnd.google-apps.document`.
2. **The actual file, preserved as-is** (a skill's `SKILL.md`, code, a real `.md`/`.csv`): pass the
   native `contentMimeType` (e.g. `text/markdown`) with `disableConversionToGoogleType: true` so
   Drive keeps the bytes instead of converting to a Doc.
3. Set `parentId` to drop it in a known folder; omit it to land in My Drive root.
4. Re-uploading leaves a duplicate (quirk #10) — get the format right on the first call rather than creating, checking,
   and re-creating.
5. **Binary files (PNGs, PDFs, video):** copy the file into the local Drive mount
   (`~/Library/CloudStorage/[email]/My Drive/<path>`) rather than
   base64-ing it through `create_file`. A 2x render runs to megabytes, all of which would pass
   through the context. Drive for desktop uploads it, but the connector can't see it until that
   sync lands, so an immediate `search_files` comes back empty, which looks like the file is
   missing (the same fail-open shape as quirk #9). Search again after the sync, then link with
   the returned `viewUrl`.

## Publish a draft as a formatted Google Doc

A draft with headings, tables, lists and links (a case study, a report) keeps its structure only through a Word file:

1. Get the draft as markdown. For a Claude doc, read it and write the markdown from the read. Its export tool returns the file inline as base64, which can't be handed on to Drive.
2. `pandoc draft.md -o draft.docx`
3. `create_file` with `contentMimeType` `application/vnd.openxmlformats-officedocument.wordprocessingml.document`, `base64Content` set to a file reference (`sha256:<hex>:<absolute path>`), and `parentId` for the folder. Leave conversion on, and confirm the returned `mimeType` is `application/vnd.google-apps.document`.
4. Format it (below).

The Google Doc is a copy. Say so, and say which one is now the original, so edits don't drift apart unnoticed.

## Format in one pass

`read_doc` on a real doc is too large to return, so the connector saves it to a file. Point the script at that file:

```
python scripts/format_gdoc.py <saved read_doc file> [--date "Nov 10, 2026"] > args.json
```

It prints the full `update_doc` arguments (requests plus the revision they were built from) for the whole house style above: fonts, every table, quotes, the byline and the Internal section. Send them as one call. `--keep-byline`, `--keep-internal` and `--no-fonts` switch parts off; `--help` lists them. A one-line summary of what it found goes to stderr: check it against what you expected before sending.

The saved read is wrapped as `{"content": {...}}`. The script unwraps it; `google-workspace`'s `docs_index.py` does not, so unwrap first if you need that helper.

You can't see the rendered doc. Column widths are an estimate from the text, so say that and ask which table looks off, if any.

## Match one doc to another

When Shaw formats part of one doc by hand and asks for another to match, read both and compare the paragraph styles and text styles of that part; apply the differences. A difference in content (a line he deleted) is a question for him, not a formatting change.
