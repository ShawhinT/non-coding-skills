# Finding and reading files

## Tool Cheatsheet

| Need | Tool |
|---|---|
| Find files by query | `search_files` (Drive query syntax) |
| Recently touched | `list_recent_files` |
| File metadata only | `get_file_metadata` |
| Read content as text | `read_file_content` |
| Download as bytes (base64) | `download_file_content` |
| Permissions | `get_file_permissions` |
| Create new file | `create_file` |
| Copy file | `copy_file` |

## Connector Quirks (have actually bitten)

1. **`mimeType = 'application/vnd.google-apps.form'` returns nothing.** The mimeType filter doesn't work for Forms specifically. Fall back to title-based search (`title contains 'form' or title contains 'intake' or ...`) or filter by the known forms folder's `parentId`.
2. **Forms can't be read or downloaded.** `read_file_content` rejects Forms ("unsupported mime type") and `download_file_content` errors internally. To see form questions or responses, open the linked response sheet in the `sheets` folder.
3. **No deep-link to individual form responses.** Without a Forms-specific MCP, the per-respondent edit URL isn't reachable — only the form's `#responses` summary URL. Tell Shaw this and offer the response-sheet row instead.
4. **Shortcuts vs. files.** The `forms` folder contains both real Forms (`application/vnd.google-apps.form`) and shortcuts (`application/vnd.google-apps.shortcut`). Shortcuts point to files shared into the workspace from elsewhere. When listing, surface both; when reading, resolve to the target ID first.
5. **Title search is case-insensitive but returned titles preserve case.** Don't echo a casing different from the file's actual name.
6. **Files that aren't shared in aren't reachable.** If a folder's `parentId` lookup returns empty but you saw the folder ID in metadata earlier, it's likely owned by another account and only individual files are shared — not the whole folder. Stop and tell Shaw rather than guessing.
7. **`create_file` only auto-converts plain text into a native Google Doc.** When the goal is an editable Google Doc (not a raw file sitting in Drive), upload the body as `contentMimeType: 'text/plain'` — Drive converts `text/plain` → `application/vnd.google-apps.document` and `text/csv` → Sheets. Uploading `text/markdown` or `text/html` does **not** convert: you get a raw `.md`/`.html` file with the markup left literal, even though you'd expect Drive to render it. So when Shaw wants a clean Doc, flatten the content to plain text rather than passing Markdown/HTML. Confirm by checking the `mimeType` on the returned object — `application/vnd.google-apps.document` means it converted; anything else means it's a raw file. (Conversely, when the file *should* stay a real `.md`/`.html` — e.g. uploading an actual skill or code file — pass its native `contentMimeType` with `disableConversionToGoogleType: true` so it isn't turned into a Doc.)
8. **A date string inside `title contains` doesn't filter reliably.** Drive tokenizes titles, and a slash-formatted date is not treated as one atomic term — so `title contains '[Company]' and title contains '2026/08/06'` returned a file titled `... - 2026/06/25 08:59 CDT - Transcript`. The clause that should have excluded it silently passed it through. Bound dates with `createdTime`/`modifiedTime` comparisons instead; reserve `title contains` for names and words. This one is nasty because it fails *open* — you get a confident-looking wrong file rather than an empty result.
9. **Folder anchoring fails silently when the folder stops being the destination.** A `parentId =` clause on a folder that's no longer receiving files returns `{}` — indistinguishable from "the file doesn't exist yet." Any hardcoded folder ID is a standing assumption about where a Google product writes, and Google changes that without notice (see the `Meet Recordings` row). When a `parentId`-scoped search comes back empty for something that should exist, re-run it unscoped before concluding the file isn't there.
10. **The connector can usually only change files it created.** `trash_file`, `update_file` and `share_file` exist, but Drive can refuse them on anything else, including Meet transcripts. For those, trash them in Chrome (Docs: File → Move to trash; folders: the folder's title menu → Move to trash). None of them replaces a file's contents, so still get the format right on the first `create_file` (quirk #7).
11. **`read_file_content` truncates a large file silently, mid-row.** Past roughly 75K characters the connector cuts the content off and returns what's left as a well-formed-looking table — the last row simply ends mid-cell, with no marker and no error. Like quirk #8 this fails open: a row count taken from that output is an undercount you'd never notice. Before trusting a read as complete, check that the tail of the content ends where the file does. When the rows are being counted, diffed, or reconciled against another system, skip `read_file_content` entirely — `download_file_content` with `exportMimeType: 'text/csv'` returns the whole file as base64, which decodes and parses in bash without passing through the context window at all.

## Search Query Syntax

`search_files` uses Drive's query language. Combine clauses with `and`, `or`, `not`, parentheses. String values must be single-quoted.

| Clause | Example |
|---|---|
| Title contains | `title contains 'invoice'` |
| Title exact | `title = 'My Doc'` |
| MIME type | `mimeType = 'application/vnd.google-apps.spreadsheet'` (works for most types — not Forms; see Quirks) |
| Folder | `parentId = '<folder_id>'` — use `'root'` for top-level My Drive |
| Fulltext | `fullText contains 'OAuth'` (matches title or body) |
| Owner | `owner = 'me'` or `owner = 'someone@example.com'` |
| Shared | `sharedWithMe = true` |
| Date | `modifiedTime > '2025-01-01T00:00:00Z'` |

When the mimeType filter misbehaves, batch keyword variants:
`title contains 'form' or title contains 'survey' or title contains 'intake' or title contains 'feedback' or title contains 'application'`

## Common Workflows

### "Find me X" (general lookup)
1. If Shaw names a known folder (forms, sheets), go straight to `parentId =` — don't fuzzy search the whole Drive.
2. Otherwise: title-based search first. Add `fullText contains` as a fallback if title hits nothing.
3. Return 5-10 hits. If >25, narrow before returning everything.

### "What does X say?" (read content)
1. Try `read_file_content` first — handles Docs, Sheets, Slides, PDFs, Office formats.
2. If the connector rejects the mime type (Forms, video, audio, images), use `download_file_content` for bytes. For Forms specifically, jump to the linked response sheet instead.
3. Quote sparingly. Don't dump full files.

### "Pull responses for the X form"
1. Look in the `sheets` folder for a sheet whose title is `<form name> (Responses)`.
2. `read_file_content` on the sheet — questions are columns, responses are rows.
3. The form itself can't be read directly; the response sheet is the canonical source.
4. When the responses are going to be counted or diffed against another system (a Kit tag, a Notion database), download the sheet as CSV instead and parse it in bash — a silent truncation (quirk #11) turns into a list of people who look missing but aren't.

### "Where's that file I [made / shared / opened] last week?"
`list_recent_files` with `orderBy: 'lastModifiedByMe'` or `'recency'`. Faster than searching.

### "What's in the [folder name] folder?"
- Known folder → use the hardcoded ID.
- Unknown folder → `title = '<folder name>' and mimeType = 'application/vnd.google-apps.folder'` to find the folder ID, then `parentId = '<id>'`.
- If `parentId =` returns empty for a folder that *should* have contents, the folder is likely owned by another account and not actually accessible — flag this to Shaw.
