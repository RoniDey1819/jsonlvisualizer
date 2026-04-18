export let records = [];
export let filtered = [];
export let currentView = 'cards';
export let currentPage = 0;
export const PER = 12;

export function setRecords(r)     { records = r; }
export function setFiltered(r)    { filtered = r; }
export function setCurrentView(v) { currentView = v; }
export function setCurrentPage(p) { currentPage = p; }