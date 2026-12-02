/* ==========================================================================
   UNIFIT AUTH SERVICE (FRONTEND INTEGRATION) v5.1
   Integração entre formulários de UI, UniFitAPI (Node.js) e UniFitAuth seguro.
   ========================================================================== */

window.UniFitAuthService = {
  async login(email, password, rememberMe = false) {
    if (!email || !password) {
      return { success: false, error: "Por favor, preencha o e-mail e a senha." };
    }

    if (window.UniFitValidators && !window.UniFitValidators.isValidEmail(email)) {
      return { success: false, error: "Por favor, informe um endereço de e-mail válido." };
    }

    // Tentativa de autenticação via API REST Node.js externa
    const apiResult = await window.UniFitAPI.post('/auth/login', { email, password, rememberMe });

    if (apiResult.success && apiResult.data && apiResult.data.token) {
      window.UniFitAPI.setToken(apiResult.data.token);
      window.UniFitStorage.setSessionToken(apiResult.data.token, !!rememberMe);
      window.UniFitStorage.set('unifit_user', apiResult.data.user);
      return { success: true, user: apiResult.data.user, token: apiResult.data.token };
    }

    // Fallback local com validação criptográfica estrita
    try {
      const authRes = await window.UniFitAuth.login(email, password, rememberMe);
      const currentUser = window.UniFitAuth.getCurrentUser();
      return { success: true, user: currentUser, token: authRes.token, isFallback: true };
    } catch (e) {
      return { success: false, error: e.message };
    }
  },

  async register(userData, rawPassword = "123456", requireConfirmation = false) {
    if (!userData || !userData.email) {
      return { success: false, error: "Dados de usuário inválidos." };
    }

    const apiResult = await window.UniFitAPI.post('/auth/register', { ...userData, password: rawPassword, requireConfirmation });

    if (apiResult.success && apiResult.data && apiResult.data.token) {
      window.UniFitAPI.setToken(apiResult.data.token);
      window.UniFitStorage.setSessionToken(apiResult.data.token, !!rememberMe);
      window.UniFitStorage.set('unifit_user', apiResult.data.user);
      return { success: true, user: apiResult.data.user, token: apiResult.data.token };
    }

    // Fallback local seguro com hash SHA-256 e verificação de duplicidade
    try {
      const regResult = await window.UniFitAuth.register(userData, rawPassword, requireConfirmation);
      const currentUser = window.UniFitAuth.getCurrentUser();
      return {
        success: true,
        user: currentUser,
        requiresConfirmation: regResult.requiresConfirmation,
        confirmationCode: regResult.confirmationCode,
        isFallback: true
      };
    } catch (e) {
      return { success: false, error: e.message };
    }
  },

  async confirmEmail(email, code) {
    const apiResult = await window.UniFitAPI.post('/auth/confirm-email', { email, code });
    if (apiResult.success) {
      return { success: true, message: apiResult.data?.message || "E-mail confirmado com sucesso." };
    }

    try {
      const res = await window.UniFitAuth.confirmEmail(email, code);
      return res;
    } catch (e) {
      return { success: false, error: e.message };
    }
  },

  async requestPasswordReset(email) {
    if (!email) {
      return { success: false, error: "Por favor, informe o seu e-mail cadastrado." };
    }

    const apiResult = await window.UniFitAPI.post('/auth/forgot-password', { email });
    if (apiResult.success) {
      return { success: true, message: apiResult.data?.message || "Instruções enviadas com sucesso." };
    }

    try {
      const res = window.UniFitAuth.requestPasswordReset(email);
      return res;
    } catch (e) {
      return { success: false, error: e.message };
    }
  },

  async resetPassword(email, code, newPassword) {
    const apiResult = await window.UniFitAPI.post('/auth/reset-password', { email, code, newPassword });
    if (apiResult.success) {
      return { success: true, message: "Senha redefinida com sucesso." };
    }

    try {
      const res = await window.UniFitAuth.resetPassword(email, code, newPassword);
      return res;
    } catch (e) {
      return { success: false, error: e.message };
    }
  },

  async fetchProfile() {
    const apiResult = await window.UniFitAPI.get('/users/me');
    if (apiResult.success && apiResult.data && apiResult.data.profile) {
      return apiResult.data.profile;
    }
    return window.UniFitAuth.getCurrentUser();
  },

  logout() {
    window.UniFitAuth.logout();
  }
};
