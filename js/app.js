import { $ } from './utils.js';
import * as state from './state.js';
import { loadFile } from './fileLoader.js';
import { render } from './renderer.js';
import { toggleTree } from './views/tree.js';
import { copyRaw } from './views/raw.js';

// ── File Loading ──
const dz = $('drop-zone');
const fileInput = $('file-input');

dz.onclick = () => fileInput.click();
fileInput.onchange = e => {
    if (e.target.files[0]) loadFile(e.target.files[0]);
};

// ── Drag and Drop ──
dz.ondragover = e => {
    e.preventDefault();
    dz.classList.add('over');
};
dz.ondragleave = () => dz.classList.remove('over');
dz.ondrop = e => {
    e.preventDefault();
    dz.classList.remove('over');
    if (e.dataTransfer.files[0]) loadFile(e.dataTransfer.files[0]);
};

// Whole-page drop
document.addEventListener('dragover', e => e.preventDefault());
document.addEventListener('drop', e => {
    e.preventDefault();
    const f = e.dataTransfer.files[0];
    if (f && (f.name.endsWith('.jsonl') || f.name.endsWith('.ndjson'))) {
        loadFile(f);
    }
});

// ── Navigation & Controls ──
$('tabs').onclick = e => {
    const btn = e.target.closest('.tab');
    if (!btn) return;
    state.setCurrentView(btn.dataset.v);
    document.querySelectorAll('.tab').forEach(t => t.classList.toggle('on', t === btn));
    state.setCurrentPage(0);
    render();
};

// Search
$('search-box').oninput = () => {
    const q = $('search-box').value.trim().toLowerCase();
    state.setFiltered(q ? state.records.filter(r => JSON.stringify(r).toLowerCase().includes(q)) : [...state.records]);
    state.setCurrentPage(0);
    render();
};

// Clear
$('clear-btn').onclick = () => {
    state.setRecords([]);
    state.setFiltered([]);
    $('upload-section').style.display = 'flex';
    $('app-section').style.display = 'none';
    fileInput.value = '';
    $('search-box').value = '';
    $('hdr-file').textContent = '';
};

// ── Event Delegation for Dynamic Content ──
document.addEventListener('click', e => {
    // Tree view toggle
    const treeToggle = e.target.closest('[data-tree-toggle]');
    if (treeToggle) {
        toggleTree(treeToggle);
        return;
    }

    // Raw view copy
    const copyBtn = e.target.closest('[data-copy]');
    if (copyBtn) {
        copyRaw(copyBtn);
        return;
    }

    // Pagination buttons
    const pgBtn = e.target.closest('[data-pg]');
    if (pgBtn && !pgBtn.disabled && !pgBtn.classList.contains('on')) {
        const p = parseInt(pgBtn.dataset.pg);
        state.setCurrentPage(p);
        render();
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
    }
});