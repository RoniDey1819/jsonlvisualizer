import { $ } from './utils.js';
import * as state from './state.js';
import { viewCards } from './views/cards.js';
import { viewTable } from './views/table.js';
import { viewTree } from './views/tree.js';
import { viewRaw }  from './views/raw.js';

export function render() {
  const start    = state.currentPage * state.PER;
  const pageRecs = state.filtered.slice(start, start + state.PER);

  $('pg-info').textContent =
    `${state.filtered.length.toLocaleString()} record${state.filtered.length !== 1 ? 's' : ''}`;

  const views = { cards: viewCards, table: viewTable, tree: viewTree, raw: viewRaw };
  $('view-area').innerHTML = (views[state.currentView] || viewCards)(pageRecs);

  renderPagination(state.filtered.length);
}

function renderPagination(total) {
  const pages = Math.ceil(total / state.PER);
  const el = $('pagination');
  if (pages <= 1) { el.innerHTML = ''; return; }

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const cp = state.currentPage;

  let html = `<button class="pbtn" data-pg="${cp - 1}" ${cp === 0 ? 'disabled' : ''}>← Prev</button>`;

  const range = new Set([0, pages - 1]);
  for (let p = clamp(cp - 2, 0, pages - 1); p <= clamp(cp + 2, 0, pages - 1); p++) range.add(p);
  const sorted = [...range].sort((a, b) => a - b);

  let prev = -1;
  for (const p of sorted) {
    if (prev >= 0 && p - prev > 1) html += `<span class="pbtn ellipsis">…</span>`;
    html += `<button class="pbtn${p === cp ? ' on' : ''}" data-pg="${p}">${p + 1}</button>`;
    prev = p;
  }
  html += `<button class="pbtn" data-pg="${cp + 1}" ${cp >= pages - 1 ? 'disabled' : ''}>Next →</button>`;
  el.innerHTML = html;
}