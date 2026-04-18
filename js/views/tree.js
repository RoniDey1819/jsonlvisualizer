import { esc, isEmb, renderEmb } from '../utils.js';
import { currentPage, PER } from '../state.js';

function treeNode(v, depth = 0) {
  if (v === null || v === undefined) return `<span class="v-null">null</span>`;
  if (isEmb(v)) return renderEmb(v);
  if (Array.isArray(v)) {
    if (v.length === 0) return `<span class="t-brace">[]</span>`;
    if (depth >= 3) return `<span class="v-arr">[${v.length} items]</span>`;
    return `<span class="t-brace">[</span><div class="t-indent">${v.slice(0, 20).map((x, i) =>
      `<div><span class="t-colon">${i}: </span>${treeNode(x, depth + 1)}</div>`
    ).join('')}${v.length > 20 ? `<div style="color:var(--hint)">… ${v.length - 20} more</div>` : ''}</div><span class="t-brace">]</span>`;
  }
  if (typeof v === 'object') {
    const ents = Object.entries(v);
    if (ents.length === 0) return `<span class="t-brace">{}</span>`;
    if (depth >= 3) return `<span class="v-arr">{${ents.length} keys}</span>`;
    return `<span class="t-brace">{</span><div class="t-indent">${ents.map(([k, val]) =>
      `<div><span class="t-key">"${esc(k)}"</span><span class="t-colon">: </span>${treeNode(val, depth + 1)}</div>`
    ).join('')}</div><span class="t-brace">}</span>`;
  }
  if (typeof v === 'string') return `<span class="v-str">"${esc(v.length > 120 ? v.slice(0, 120) + '…' : v)}"</span>`;
  if (typeof v === 'number') return `<span class="v-num">${v}</span>`;
  if (typeof v === 'boolean') return `<span class="v-bool">${v}</span>`;
  return esc(String(v));
}

export function viewTree(recs) {
  if (!recs.length) return `<div class="empty-state">No records match your search.</div>`;
  const offset = currentPage * PER;
  return `<div class="tree-list">${recs.map((r, i) => {
    const idx = offset + i + 1;
    const entries = (typeof r === 'object' && r !== null && !Array.isArray(r))
      ? Object.entries(r) : [['value', r]];
    return `<div class="tree-rec">
      <div class="tree-rec-hd" data-tree-toggle>
        <span class="tr-toggle">▶</span>
        <span>Record #${idx}</span>
        <span style="margin-left:auto;font-weight:400;opacity:.6">${entries.length} fields</span>
      </div>
      <div class="tree-body">
        ${entries.map(([k, v]) => `<div><span class="t-key">"${esc(k)}"</span><span class="t-colon">: </span>${treeNode(v)}</div>`).join('')}
      </div>
    </div>`;
  }).join('')}</div>`;
}

// Called by app.js via event delegation
export function toggleTree(hd) {
  const body = hd.nextElementSibling;
  const tog  = hd.querySelector('.tr-toggle');
  const open = body.classList.contains('open');
  body.classList.toggle('open', !open);
  tog.classList.toggle('open', !open);
}
