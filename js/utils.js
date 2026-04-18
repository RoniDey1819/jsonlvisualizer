export const $ = id => document.getElementById(id);
export const esc = s => String(s)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;')
  .replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function isEmb(v) {
  return Array.isArray(v) && v.length > 8 && v.every(x => typeof x === 'number');
}

export function isTimestamp(key, val) {
  const k = key.toLowerCase();
  return typeof val === 'number'
    && (k.includes('timestamp') || k.includes('_at') || k === 'time' || k === 'date')
    && val > 1e12 && val < 1e13;
}

export function fmtTimestamp(v) {
  try { return new Date(v).toLocaleString(); } catch { return v; }
}

export function embStats(arr) {
  let mn = Infinity, mx = -Infinity, sum = 0;
  for (const x of arr) { if (x < mn) mn = x; if (x > mx) mx = x; sum += x; }
  const mean = sum / arr.length;
  let vr = 0; for (const x of arr) vr += (x - mean) ** 2;
  return { dim: arr.length, min: mn, max: mx, mean, std: Math.sqrt(vr / arr.length) };
}

export function sparklineSVG(arr, w = 90, h = 26) {
  const n = Math.min(arr.length, 90);
  const s = Array.from({ length: n }, (_, i) => arr[Math.floor(i * arr.length / n)]);
  const mn = Math.min(...s), mx = Math.max(...s), rng = mx - mn || 1;
  const pts = s.map((v, i) =>
    `${((i / (n - 1)) * w).toFixed(1)},${(h - 1 - ((v - mn) / rng) * (h - 4)).toFixed(1)}`
  ).join(' ');
  return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg" style="flex-shrink:0">
    <polyline points="${pts}" fill="none" stroke="#0F6E56" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`;
}

export function renderEmb(arr) {
  const s = embStats(arr);
  return `<div class="emb-widget">
    ${sparklineSVG(arr)}
    <span class="emb-dim">${s.dim}-dim</span>
    <div class="emb-meta">
      <span class="emb-stat">min ${s.min.toFixed(4)} · max ${s.max.toFixed(4)}</span>
      <span class="emb-stat">μ ${s.mean.toFixed(4)} · σ ${s.std.toFixed(4)}</span>
    </div>
  </div>`;
}

export function renderVal(v, key = '') {
  if (v === null || v === undefined) return `<span class="v-null">null</span>`;
  if (isEmb(v)) return renderEmb(v);
  if (Array.isArray(v)) {
    if (v.length === 0) return `<span class="v-arr">[]</span>`;
    if (v.length <= 6 && v.every(x => x === null || typeof x !== 'object')) {
      return `<span class="v-arr">[${v.map(x => renderVal(x)).join(', ')}]</span>`;
    }
    return `<span class="v-arr">[${v.length} items]</span>`;
  }
  if (typeof v === 'object') {
    const ks = Object.keys(v);
    return `<span class="v-arr">{ ${ks.slice(0, 4).map(esc).join(', ')}${ks.length > 4 ? ' …' : ''} }</span>`;
  }
  if (typeof v === 'string') {
    if (v.startsWith('http')) {
      return `<a href="${esc(v)}" target="_blank" style="color:#0D47A1">${esc(v.length > 60 ? v.slice(0, 60) + '…' : v)}</a>`;
    }
    return `<span class="v-str">"${esc(v.length > 180 ? v.slice(0, 180) + '…' : v)}"</span>`;
  }
  if (typeof v === 'number') {
    if (isTimestamp(key, v)) {
      return `<span class="v-num">${v}</span> <span class="v-ts">(${esc(fmtTimestamp(v))})</span>`;
    }
    return `<span class="v-num">${v}</span>`;
  }
  if (typeof v === 'boolean') return `<span class="v-bool">${v}</span>`;
  return esc(String(v));
}

export function getType(v) {
  if (v === null) return 'null';
  if (isEmb(v)) return 'embedding';
  if (Array.isArray(v)) return 'array';
  return typeof v;
}

export const TYPE_COLOR = {
  embedding: '#0F6E56', array: '#3B6D11', object: '#185FA5',
  string: '#534AB7', number: '#854F0B', boolean: '#993C1D', null: '#5F5E5A'
};