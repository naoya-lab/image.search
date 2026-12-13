'use strict';

const mriLibrary = (() => {
  const key = 'imagingAssistMRI.library.v1';
  function read() {
    try { return JSON.parse(localStorage.getItem(key)) || {}; }
    catch { return {}; }
  }
  function update(list, entries) {
    try { localStorage.setItem(key, JSON.stringify({...read(), [list]: entries})); }
    catch { /* Keep the current screen usable when storage is unavailable. */ }
  }
  const get = list => Array.isArray(read()[list]) ? read()[list] : [];
  return {
    get,
    visit(item) {
      update('recent', [item, ...get('recent').filter(entry => entry.url !== item.url)].slice(0, 30));
    },
    toggle(item) {
      const current = get('favorites');
      const exists = current.some(entry => entry.url === item.url);
      update('favorites', exists ? current.filter(entry => entry.url !== item.url) : [...current, item]);
      return !exists;
    }
  };
})();
