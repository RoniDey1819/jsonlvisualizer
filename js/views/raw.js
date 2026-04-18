import { esc, isEmb, embStats } from '../utils.js';
import { currentPage, PER } from '../state.js';

function simplify(obj) {
  if (obj === null || typeof obj !== 'object') return obj;
  if (isEmb(obj)) {
    const s = embStats(obj);
    return `[${obj.length}-dim vector · min:${s.min.toFixed(4)} max:${s.max.toFixed(4)} μ:${s.mean.toFixed(4)}]`;
  }
  if (Array.isArray(obj)) return obj.map(simplify);
  const out = {};
  for (const [k, v] of Object.entries(obj)) out[k] = simplify(v);
  return out;
}

function syntaxHighlight(json) {
  return json
    .replace(/("(\\u[a-zA-Z0-9]{4}|\\[^u]|[^\\"])*"(\s*:)?)/g, m =>
      m.endsWith(':') ? `<span class="s-key">${m}</span>` : `<span class="s-str">${m}</span>`)
    .replace(/\b(true|false)\b/g, `<span class="s-bool">$1</span>`)
    .replace(/\bnull\b/g, `<span class="s-null">null</span>`)
    .replace(/\b(-?\d+\.?\d*([eE][+-]?\d+)?)\b(?!")/g, `<span class="s-num">$1</span>`)
    .replace(/\["(\d+-dim vector[^"]+)"\]/g, `[<span class="s-emb">"$1"</span>]`);
}

export function viewRaw(recs) {
  if (!recs.length) return `<div class="empty-state">No records match your search.</div>`;
  const offset = currentPage * PER;
  return `<div class="raw-list">${recs.map((r, i) => {
    const idx = offset + i + 1;
    const json = JSON.stringify(simplify(r), null, 2);
    const highlighted = syntaxHighlight(esc(json));
    return `<div class="raw-rec">
      <div class="raw-hd">
        <span>Record #${idx}</span>
        <button class="copy-btn" data-copy="${encodeURIComponent(json)}">Copy</button>
      </div>
      <div class="raw-code">${highlighted}</div>
    </div>`;
  }).join('')}</div>`;
}

// Called by app.js via event delegation
export function copyRaw(btn) {
  const json = decodeURIComponent(btn.dataset.copy);
  navigator.clipboard.writeText(json).then(() => {
    btn.textContent = 'Copied!';
    setTimeout(() => btn.textContent = 'Copy', 1500);
  });
}
