export function parseJSONL(text) {
  const out = [], errors = [];
  text.split('\n').forEach((line, i) => {
    const l = line.trim();
    if (!l) return;
    try { out.push(JSON.parse(l)); }
    catch (e) { errors.push(i + 1); }
  });
  return { records: out, errors };
}

export function buildSchema(recs) {
  const fields = {};
  for (const r of recs) {
    if (typeof r !== 'object' || r === null || Array.isArray(r)) continue;
    for (const [k, v] of Object.entries(r)) {
      const t = getType(v);
      if (!fields[k]) fields[k] = { types: {}, count: 0 };
      fields[k].types[t] = (fields[k].types[t] || 0) + 1;
      fields[k].count++;
    }
  }
  return Object.entries(fields).map(([key, info]) => {
    const dom = Object.entries(info.types).sort((a, b) => b[1] - a[1])[0][0];
    return { key, type: dom, count: info.count };
  });
}

function getType(v) {
  if (v === null) return 'null';
  if (Array.isArray(v) && v.length > 8 && v.every(x => typeof x === 'number')) return 'embedding';
  if (Array.isArray(v)) return 'array';
  return typeof v;
}