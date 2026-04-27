/* ── storage.js ──
   Handles all localStorage read/write operations.
   Exposes a simple StorageService object.
*/

const StorageService = (() => {
  const KEY = 'taskscheduler_tasks';

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      console.warn('[StorageService] Failed to load tasks:', e);
      return [];
    }
  }

  function save(tasks) {
    try {
      localStorage.setItem(KEY, JSON.stringify(tasks));
    } catch (e) {
      console.warn('[StorageService] Failed to save tasks:', e);
    }
  }

  function clear() {
    localStorage.removeItem(KEY);
  }

  return { load, save, clear };
})();
