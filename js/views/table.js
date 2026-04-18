import { esc, isEmb, embStats, isTimestamp, fmtTimestamp } from '../utils.js';
import { currentPage, PER } from '../state.js';

export function viewTable(recs) {
  if (!recs.length) return `<div class="empty-state">No records match your search.</div>`;
  const keys = [...new Set(recs.flatMap(r =>
    (typeof r === 'object' && r !== null && !Array.isArray(r)) ? Object.keys(r) : ['value']
  ))];
  const offset = currentPage * PER;
  return `<div class="tbl-wrap"><table>
    <thead><tr><th>#</th>${keys.map(k => `<th>${esc(k)}</th>`).join('')}</tr></thead>
    <tbody>${recs.map((r, i) => {
      const idx = offset + i + 1;
      const obj = (typeof r === 'object' && r !== null && !Array.isArray(r)) ? r : { value: r };
      return `<tr><td style="color:var(--hint);font-size:11px">${idx}</td>${keys.map(k => {
        const v = obj[k];
        if (v === undefined) return `<td style="color:var(--hint)">—</td>`;
        if (isEmb(v)) { const s = embStats(v); return `<td><span style="color:var(--accent);font-weight:700">${s.dim}-dim</span></td>`; }
        if (v === null) return `<td><span class="v-null">null</span></td>`;
        if (isTimestamp(k, v)) return `<td title="${esc(fmtTimestamp(v))}">${esc(fmtTimestamp(v))}</td>`;
        if (Array.isArray(v)) return `<td><span class="v-arr">[${v.length}]</span></td>`;
        if (typeof v === 'object') return `<td><span class="v-arr">{…}</span></td>`;
        if (typeof v === 'string') return `<td title="${esc(v)}">${esc(v.length > 40 ? v.slice(0, 40) + '…' : v)}</td>`;
        if (typeof v === 'boolean') return `<td><span class="v-bool">${v}</span></td>`;
        return `<td>${esc(String(v))}</td>`;
      }).join('')}</tr>`;
    }).join('')}</tbody>
  </table></div>`;
}
