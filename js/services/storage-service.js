/* ==========================================================================
   UNIFIT STORAGE SERVICE - v5.0
   Gerenciamento seguro de persistência local (LocalStorage + In-Memory Fallback).
   Garante funcionamento 100% perfeito tanto em http/https quanto no protocolo file:///.
   ========================================================================== */

(function () {
  const _memoryStore = {};
  let _storageAvailable = null;

  function isLocalStorageAvailable() {
    if (_storageAvailable !== null) return _storageAvailable;
    try {
      if (typeof window !== "undefined" && "localStorage" in window && window.localStorage !== null) {
        const testKey = "__unifit_storage_test__";
        window.localStorage.setItem(testKey, "1");
        window.localStorage.removeItem(testKey);
        _storageAvailable = true;
        return true;
      }
    } catch (e) {
      _storageAvailable = false;
      return false;
    }
    _storageAvailable = false;
    return false;
  }

  window.UniFitStorage = {
    get(key, defaultValue = null) {
      if (isLocalStorageAvailable()) {
        try {
          const item = window.localStorage.getItem(key);
          if (item !== null) {
            const parsed = JSON.parse(item);
            _memoryStore[key] = parsed;
            return parsed;
          }
        } catch (e) {
          console.warn(`[UniFitStorage] Erro ao ler "${key}" do localStorage:`, e);
        }
      }
      return key in _memoryStore ? _memoryStore[key] : defaultValue;
    },

    set(key, value) {
      _memoryStore[key] = value;
      if (isLocalStorageAvailable()) {
        try {
          window.localStorage.setItem(key, JSON.stringify(value));
          return true;
        } catch (e) {
          console.warn(`[UniFitStorage] Erro ao salvar "${key}" no localStorage:`, e);
        }
      }
      return true;
    },

    remove(key) {
      delete _memoryStore[key];
      if (isLocalStorageAvailable()) {
        try {
          window.localStorage.removeItem(key);
        } catch (e) { }
      }
      return true;
    },

    clear() {
      for (const k in _memoryStore) delete _memoryStore[k];
      if (isLocalStorageAvailable()) {
        try {
          window.localStorage.clear();
        } catch (e) { }
      }
      return true;
    }
  };
})();
