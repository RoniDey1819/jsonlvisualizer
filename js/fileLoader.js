import * as state from './state.js';
import { $, esc, TYPE_COLOR } from './utils.js';
import { parseJSONL, buildSchema } from './parser.js';
import { render } from './renderer.js';

export function loadFile(file) {
  const reader = new FileReader();
  reader.onload = e => {
    const { records: recs, errors } = parseJSONL(e.target.result);
    state.setRecords([...recs]);
    state.setFiltered([...recs]);
    state.setCurrentPage(0);

    // Header filename
    $('hdr-file').textContent = file.name;

    // Schema
    const schema = buildSchema(recs);
    const embFields = schema.filter(s => s.type === 'embedding');
    const totalFields = schema.length;

    // Stats
    $('stats-bar').innerHTML = `
      <div class="stat"><span class="stat-l">Records</span><span class="stat-v">${recs.length.toLocaleString()}</span></div>
      <div class="stat"><span class="stat-l">Fields</span><span class="stat-v">${totalFields}</span></div>
      ${embFields.length ? `<div class="stat"><span class="stat-l">Embeddings</span><span class="stat-v accent">${embFields.length}</span></div>` : ''}
      <div class="stat"><span class="stat-l">File size</span><span class="stat-v">${file.size > 1e6 ? (file.size / 1e6).toFixed(1) + ' MB' : (file.size / 1024).toFixed(1) + ' KB'}</span></div>
      ${errors.length ? `<div class="stat"><span class="stat-l" style="color:#c0392b">Parse errors</span><span class="stat-v" style="color:#c0392b;font-size:13px">${errors.length} line${errors.length !== 1 ? 's' : ''}</span></div>` : ''}
    `;

    // Schema pills
    $('schema-bar').innerHTML = schema.map(s => `
      <span class="field-pill">
        <span class="pill-dot" style="background:${TYPE_COLOR[s.type] || '#888'}"></span>
        <span>${esc(s.key)}</span>
        <span class="pill-type">${s.type}</span>
      </span>`).join('');

    // Show app
    $('upload-section').style.display = 'none';
    $('app-section').style.display = 'block';
    render();
  };
  reader.readAsText(file);
}