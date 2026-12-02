/* ==========================================================================
   UNIFIT STORAGE SERVICE - v5.2
   Persistência local segura (LocalStorage + SessionStorage + Fallback em Memória)
   com isolamento estrito de dados por conta de usuário autenticada.
   ========================================================================== */

(function() {
  const _memoryStore = {};
  const _sessionMemory = {};
  let _storageAvailable = null;
  let _sessionStorageAvailable = null;

  // Chaves que pertencem exclusivamente a cada conta individual
  const USER_SCOPED_KEYS = new Set([
    "unifit_user",
    "unifit_workout_plan",
    "unifit_custom_workouts",
    "unifit_history",
    "unifit_measurements",
    "unifit_personal_records",
    "unifit_pr_history",
    "unifit_evolution_photos",
    "unifit_gamification",
    "unifit_notifications",
    "unifit_subscription",
    "unifit_transactions",
    "unifit_active_session_state",
    "unifit_preferences"
  ]);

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

  function isSessionStorageAvailable() {
    if (_sessionStorageAvailable !== null) return _sessionStorageAvailable;
    try {
      if (typeof window !== "undefined" && "sessionStorage" in window && window.sessionStorage !== null) {
        const testKey = "__unifit_session_test__";
        window.sessionStorage.setItem(testKey, "1");
        window.sessionStorage.removeItem(testKey);
        _sessionStorageAvailable = true;
        return true;
      }
    } catch (e) {
      _sessionStorageAvailable = false;
      return false;
    }
    _sessionStorageAvailable = false;
    return false;
  }

  function rawGet(key, defaultValue = null) {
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
  }

  function rawSet(key, value) {
    _memoryStore[key] = value;
    if (isLocalStorageAvailable()) {
      try {
        window.localStorage.setItem(key, JSON.stringify(value));
        return true;
      } catch (e) {
        console.warn(`[UniFitStorage] Erro ao salvar "${key}" no localStorage:`, e);
        if (window.showUniFitToast) {
          window.showUniFitToast("Armazenamento local cheio. Remova fotos antigas para liberar espaço.", "red");
        }
        return false;
      }
    }
    return true;
  }

  function rawRemove(key) {
    delete _memoryStore[key];
    if (isLocalStorageAvailable()) {
      try {
        window.localStorage.removeItem(key);
      } catch (e) {}
    }
    return true;
  }

  function sessionGet(key, defaultValue = null) {
    if (isSessionStorageAvailable()) {
      try {
        const item = window.sessionStorage.getItem(key);
        if (item !== null) {
          const parsed = JSON.parse(item);
          _sessionMemory[key] = parsed;
          return parsed;
        }
      } catch (e) {}
    }
    return key in _sessionMemory ? _sessionMemory[key] : defaultValue;
  }

  function sessionSet(key, value) {
    _sessionMemory[key] = value;
    if (isSessionStorageAvailable()) {
      try {
        window.sessionStorage.setItem(key, JSON.stringify(value));
        return true;
      } catch (e) {}
    }
    return true;
  }

  function sessionRemove(key) {
    delete _sessionMemory[key];
    if (isSessionStorageAvailable()) {
      try {
        window.sessionStorage.removeItem(key);
      } catch (e) {}
    }
    return true;
  }

  function normalizeEmail(email) {
    return String(email || "").trim().toLowerCase();
  }

  function buildScopedKey(email, key) {
    const clean = normalizeEmail(email);
    return `unifit_acct::${clean}::${key}`;
  }

  function getActiveUserEmail() {
    // Verifica token na sessão temporária primeiro, depois persistido
    const token = sessionGet("unifit_token", null) || rawGet("unifit_token", null);
    if (!token) return null;
    try {
      const decoded = JSON.parse(atob(token));
      if (decoded.exp && decoded.exp < Date.now()) {
        return null;
      }
      return decoded.email ? normalizeEmail(decoded.email) : null;
    } catch (e) {
      return null;
    }
  }

  window.UniFitStorage = {
    USER_SCOPED_KEYS,

    getActiveUserEmail,

    getSessionToken() {
      return sessionGet("unifit_token", null) || rawGet("unifit_token", null);
    },

    setSessionToken(token, persist = false) {
      sessionRemove("unifit_token");
      rawRemove("unifit_token");
      if (persist) {
        return rawSet("unifit_token", token);
      }
      return sessionSet("unifit_token", token);
    },

    clearSessionTokens() {
      sessionRemove("unifit_token");
      rawRemove("unifit_token");
      sessionRemove("unifit_jwt_token");
      rawRemove("unifit_jwt_token");
    },

    getForUser(email, key, defaultValue = null) {
      if (!email) return defaultValue;
      return rawGet(buildScopedKey(email, key), defaultValue);
    },

    setForUser(email, key, value) {
      if (!email) return false;
      return rawSet(buildScopedKey(email, key), value);
    },

    removeForUser(email, key) {
      if (!email) return false;
      return rawRemove(buildScopedKey(email, key));
    },

    clearForUser(email) {
      if (!email) return false;
      USER_SCOPED_KEYS.forEach(k => {
        rawRemove(buildScopedKey(email, k));
      });
      return true;
    },

    get(key, defaultValue = null) {
      if (key === "unifit_token") {
        return this.getSessionToken() ?? defaultValue;
      }
      if (USER_SCOPED_KEYS.has(key)) {
        const activeEmail = getActiveUserEmail();
        if (!activeEmail) return defaultValue;
        return this.getForUser(activeEmail, key, defaultValue);
      }
      return rawGet(key, defaultValue);
    },

    set(key, value) {
      if (key === "unifit_token") {
        return this.setSessionToken(value, true);
      }
      if (USER_SCOPED_KEYS.has(key)) {
        const activeEmail = getActiveUserEmail();
        if (!activeEmail) {
          console.warn(`[UniFitStorage] Tentativa de gravar dado privado "${key}" sem sessão ativa.`);
          return false;
        }
        return this.setForUser(activeEmail, key, value);
      }
      return rawSet(key, value);
    },

    remove(key) {
      if (key === "unifit_token") {
        this.clearSessionTokens();
        return true;
      }
      if (USER_SCOPED_KEYS.has(key)) {
        const activeEmail = getActiveUserEmail();
        if (!activeEmail) return false;
        return this.removeForUser(activeEmail, key);
      }
      return rawRemove(key);
    },

    clear() {
      for (const k in _memoryStore) delete _memoryStore[k];
      for (const k in _sessionMemory) delete _sessionMemory[k];
      if (isLocalStorageAvailable()) {
        try {
          window.localStorage.clear();
        } catch (e) {}
      }
      if (isSessionStorageAvailable()) {
        try {
          window.sessionStorage.clear();
        } catch (e) {}
      }
      return true;
    }
  };
})();
