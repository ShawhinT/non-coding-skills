---
name: "google-helper"
description: "Work with Shaw's Google Drive, Docs and Sheets (aibuilder.academy workspace): find and read files, navigate known folders, look up Meet transcripts, publish a draft as a Google Doc, and create or format a Google Sheet in his house style. Holds his folder IDs, connector quirks and ABA formatting; the built-in google-workspace skill covers raw API mechanics. Use whenever Shaw asks to find a file in Drive, read a Google Doc/Sheet/Slide/PDF, look in a folder, pull form responses, or shares a Drive URL: \"find X in my drive\", \"what's in the forms folder\", \"read this doc\", \"pull the responses for X\", \"where's that proposal I wrote\", \"do I have a file about X\", \"the spreadsheet I made last week\". Also use when he wants something saved or published to Drive as a Google Doc or Sheet, or an existing one formatted: \"make this a Google Doc\", \"put it in the X folder\", \"make it a Google Sheet\", \"update the font\", \"improve the table formatting\". Do NOT use for file *organization* (moving, renaming, batch operations)."
---

# Google Helper

Reference for Shaw's Google Drive, Docs and Sheets: finding and reading files, publishing drafts as Google Docs, and creating Sheets, in his house style and around the connectors' footguns. Load it, then open the reference file for the task.

| Task | Read |
|---|---|
| Find a file, read its contents, list a folder, pull form responses | `references/finding.md` |
| Find the Meet transcript for a call | `references/transcripts.md` |
| Save or publish something as a Google Doc, or format one | `references/docs.md` |
| Create or format a Google Sheet | `references/sheets.md` |

The built-in `google-workspace` skill covers how the Docs, Sheets and Slides APIs behave. This skill holds what is Shaw's: his folders, his formatting, and what has gone wrong before.

## Workspace

The Drive connector is wired to Shaw's **aibuilder.academy** account only (the ABA business workspace). Files owned by other accounts (Shaw's personal Gmail, clients, collaborators) only surface when they've been explicitly shared into the aibuilder.academy workspace — those show up in search with `sharedWithMeTime` populated. There's no way to list arbitrary contents of folders owned by other accounts; only individually shared files are reachable.

When linking back to Shaw, use the `viewUrl` returned by the API. Don't hand-rewrite URLs.

## Known Folders

Hardcoded folder IDs Shaw uses regularly. When asked about content in any of these, search by `parentId =` directly instead of doing a fuzzy title search.

| Folder | ID | What's inside |
|---|---|---|
| `forms` | `1nExDY6bLRQWq73TfX1ihZpQsPDqsbRrD` | Google Forms (intake, testimonial, feedback, etc.). Some entries are shortcuts to Forms shared in from elsewhere. |
| `sheets` | `1hMTTUsNov7u3gfrP6Y1N50IplfpxFZpC` | Linked response sheets for the forms above. |
| `Meet Recordings` | `14fmJnjIU0Dj5xL9trSxOJe_vUTdhQOyV` | **Historical only — holds Meet transcripts through 2026-07-24.** From ~2026-07-25 on, Meet writes into one folder per calendar event, so this ID stopped collecting them. Don't anchor a transcript search to it; see `references/transcripts.md`. |
| `agents` | `1jyO_4Z95-KY8_XfYqGNMHCdzFItqTm3B` | Handoff / research-brief docs prepared for downstream agents and content work (e.g. brainstorm + research handoffs synthesized from Notion, transcripts, and CRM). Plain Google Docs, named `[Topic] Handoff — [Detail]`. |

When Shaw says "the forms folder" or "my response sheets," use the IDs above directly.

## Two rules for anything you create or change

**Create once.** The connector can't replace a Drive file's contents, so every correction made by re-uploading leaves another copy to clean up. Settle the format (Sheet or CSV, Doc or file), the name, the folder and the contents before the first `create_file`. Changes after that go through the Docs or Sheets connector, in the same file.

**Read right before you write.** Shaw is often in the file while you work. A write built on an older read lands on indexes that have moved, or undoes what he just did. Read again before each write, and when a write is rejected because the file changed, look at what he changed before rebuilding: the thing you were about to do may already be done.

## Linking Back to Shaw

When sharing a file:
- **Google native (Doc/Sheet/Slide)**: use the `viewUrl` from the API.
- **Form**: `https://docs.google.com/forms/d/<id>/edit` — append `#responses` to land on the responses tab.
- **Folder**: `https://drive.google.com/drive/folders/<id>`

Always copy the URL the API returns; don't hand-craft.

---

If a question hits a quirk not listed here (new error, unexpected mime type behavior), surface it to Shaw rather than guessing. The connector is undocumented in places.
