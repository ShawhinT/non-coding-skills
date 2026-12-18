// Excel window + Claude file card. Load after claude-ui.js. Scene content stays out of this file.
// Excel window. `reveal`: rows fade in from that time. `hl`: {row, col, at} cell highlights. cls 'styled' = formatted sheet.
function xl({ file, tabs, active = 0, sheet, rows, cls = '', reveal = null, step = 0.22, hl = [], boldLast = false }) {
  const nums = [].concat(sheet.num), L = 'ABCDEFGHIJ';
  const cg = `<colgroup><col style="width:60px">${sheet.cols.map(c => `<col style="width:${c[1]}px">`).join('')}</colgroup>`;
  const td = (v, r, c) => { const h = hl.find(h => h.row === r && (h.col === c || h.col === 'all'));
    return `<td class="${nums.includes(c) ? 'num' : ''}">${h ? `<i class="xh" style="--d:${h.at}s"></i>` : ''}<span>${v}</span></td>`; };
  const body = rows.map((r, i) => `<tr class="${i % 2 ? 'alt' : ''} ${boldLast && i === rows.length - 1 ? 'tot' : ''}"><th>${i + 2}</th>${r.map((v, c) => reveal == null ? td(v, i, c) : td(`<b class="rv" style="--d:${(reveal + i * step + c * 0.03).toFixed(2)}s">${v}</b>`, i, c)).join('')}</tr>`).join('');
  let blank = ''; for (let i = rows.length; i < 15; i++) blank += `<tr><th>${i + 2}</th>${sheet.cols.map(() => '<td></td>').join('')}</tr>`;
  return `<div class="xl ${cls}"><div class="xt"><img src="../shared/excel.png" alt=""><span>${file}</span><em>Saved</em></div>
    <div class="xr">${['File', 'Home', 'Insert', 'Page Layout', 'Formulas', 'Data', 'Review', 'View'].map(t => `<span class="${t === 'Home' ? 'on' : ''}">${t}</span>`).join('')}</div>
    <div class="xf"><span class="nb">A1</span><span class="fx">fx</span><span>${sheet.cols[0][0]}</span></div>
    <table>${cg}<tr class="let"><th></th>${sheet.cols.map((_, i) => `<th>${L[i]}</th>`).join('')}</tr>
    <tr class="hd"><th>1</th>${sheet.cols.map((c, i) => `<td class="${nums.includes(i) ? 'num' : ''}"><span>${c[0]}</span></td>`).join('')}</tr>${body}${blank}</table>
    <div class="xs">${tabs.map((t, i) => `<span class="${i === active ? 'on' : ''}">${t}</span>`).join('')}<span class="pl">+</span></div></div>`;
}
// File card for the Claude chat that produced the spreadsheet; enters at d seconds.
const xlFileCard = (name, d) => `<div class="filecard xfc in" style="--d:${d}s"><div class="fh" style="margin:0"><img src="../shared/excel.png" alt=""><div><b>${name}</b><small>Spreadsheet · XLSX</small></div></div></div>`;
