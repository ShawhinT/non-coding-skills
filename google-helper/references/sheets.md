# Google Sheets

Quirk numbers refer to the Connector Quirks list in `finding.md`.

## Sheet or CSV

Data Shaw will read, sort or edit goes in a Google Sheet. A `.csv` is for handing data to another tool. Decide before the first upload: a CSV made first and a Sheet made after are two files, and one has to be cleaned up.

## Create

`create_file` with the rows as `text/csv` and conversion left on gives a native Sheet (quirk #7). Confirm the returned `mimeType` is `application/vnd.google-apps.spreadsheet`. Give it a plain title, not a filename.

A new Sheet is invisible to the Sheets connector for a minute or two: `get_spreadsheet` answers "Spreadsheet not found or unavailable". That is a delay, not a permissions or account problem. Try again before telling Shaw anything failed.

## House style

Header row: fill cerulean `#087ca7`, bold white text. As with Docs, `aba-brand-system` is the authority for the colour when it is available.

A converted Sheet's tab has a non-zero `sheetId`, so read it first (`get_spreadsheet`, `fields: ["sheets.properties"]`), then one `update_spreadsheet` call:

```json
[{"repeatCell": {"range": {"sheetId": <id>, "startRowIndex": 0, "endRowIndex": 1, "startColumnIndex": 0, "endColumnIndex": <columns>},
  "cell": {"userEnteredFormat": {"backgroundColorStyle": {"rgbColor": {"red": 0.031, "green": 0.486, "blue": 0.655}},
           "textFormat": {"bold": true, "foregroundColorStyle": {"rgbColor": {"red": 1, "green": 1, "blue": 1}}}}},
  "fields": "userEnteredFormat.backgroundColorStyle,userEnteredFormat.textFormat.bold,userEnteredFormat.textFormat.foregroundColorStyle"}}]
```
