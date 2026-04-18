import { esc, renderVal } from '../utils.js';
import { currentPage, PER } from '../state.js';

export function viewCards(recs) {
  if (!recs.length) return `<div class="empty-state">No records match your search.</div>`;
  const offset = currentPage * PER;
  return `<div class="cards-grid">${recs.map((r, i) => {
    const idx = offset + i + 1;
    const entries = (typeof r === 'object' && r !== null && !Array.isArray(r))
      ? Object.entries(r) : [['value', r]];
    return `<div class="card">
      <div class="card-hd"><span>Record #${idx}</span><span>${entries.length} field${entries.length !== 1 ? 's' : ''}</span></div>
      <div class="card-body">${entries.map(([k, v]) => `
        <div class="kv-row">
          <span class="kv-key">${esc(k)}</span>
          <span class="kv-val">${renderVal(v, k)}</span>
        </div>`).join('')}
      </div>
    </div>`;
  }).join('')}</div>`;
}