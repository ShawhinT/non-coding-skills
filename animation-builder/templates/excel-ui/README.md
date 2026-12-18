# excel-ui kit

Full-frame Excel window, for demos where Claude's output is a spreadsheet. Simplified, not measured from
a capture of real Excel: if the clip has to pass as the real app, capture it first
(`references/third-party-ui-mockups.md`).

Copy `excel-ui.css`, `excel-ui.js` and `excel.png` into `<video>/assets/src/shared/` next to the
claude-ui kit (it reuses that kit's captions and keyframes). See `scene-example.html`.

`xl({ file, tabs, active, sheet, rows, cls, reveal, step, hl, boldLast })`
- `sheet`: `{cols: [[header, width], ...], num}`. `num` is the index (or indexes) of right-aligned
  number columns. Column widths plus the 60px row-number column should total 1920.
- `rows`: arrays of display strings, at most 15. Format numbers before passing them in.
- `reveal`: seconds when rows start filling in, `step` apart. Omit it to show them from t=0.
- `hl`: `[{row, col, at}]` yellow cell highlights; `col: 'all'` tints the row.
- `cls: 'styled'`: colored header and banded rows. `boldLast`: bold totals row. `active`: open tab index.

To change state mid-scene, put the second `xl()` in `<div class="xlb" style="--at:Ns">` over the first.
`xlFileCard(name, d)` is the file card to show in the Claude session that made the sheet.
When several scenes show the same sheet, keep the rows in one data file and compute the totals from it.
