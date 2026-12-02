/* ==========================================================================
   UNIFIT - LOGIN PAGE CONTROLLER v5.1
   Validação em tempo real, alternância de visibilidade de senha,
   autenticação criptográfica com loading visual, tratamento de erros,
   persistência de sessão (Lembrar-me) e fluxo de recuperação.
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  // 1. Elementos do DOM
  const loginForm = document.getElementById("loginForm");
  const loginEmail = document.getElementById("loginEmail");
  const loginPassword = document.getElementById("loginPassword");
  const rememberMe = document.getElementById("rememberMe");
  const btnSubmitLogin = document.getElementById("btnSubmitLogin");
  const btnSubmitText = document.getElementById("btnSubmitText");

  const togglePasswordBtn = document.getElementById("togglePasswordBtn");
  const togglePasswordIcon = document.getElementById("togglePasswordIcon");

  const loginAlert = document.getElementById("loginAlert");
  const loginAlertMessage = document.getElementById("loginAlertMessage");
  const loginAlertIcon = document.getElementById("loginAlertIcon");

  const emailErrorMsg = document.getElementById("emailErrorMsg");
  const passwordErrorMsg = document.getElementById("passwordErrorMsg");

  // Painéis de Recuperação
  const linkForgotPassword = document.getElementById("linkForgotPassword");
  const linkBackToLogin = document.getElementById("linkBackToLogin");
  const recoveryContainer = document.getElementById("recovery-form-container");
  const recoveryRequestForm = document.getElementById("recoveryRequestForm");
  const recoveryResetForm = document.getElementById("recoveryResetForm");
  const recoveryEmail = document.getElementById("recoveryEmail");
  const recoveryCode = document.getElementById("recoveryCode");
  const recoveryNewPassword = document.getElementById("recoveryNewPassword");

  // 2. Pré-carregar contas de demonstração se vazio
  if (window.UniFitAuth && typeof window.UniFitAuth.initDemoUserIfEmpty === "function") {
    window.UniFitAuth.initDemoUserIfEmpty();
  }

  // Se já estiver autenticado e houver token válido, redireciona ao Dashboard
  if (window.UniFitAuth && window.UniFitAuth.isAuthenticated()) {
    const params = new URLSearchParams(window.location.search);
    const redirectTo = params.get("redirect") || "index.html#dashboard-section";
    showAlert("Sessão ativa detectada. Redirecionando...", "success");
    setTimeout(() => {
      window.location.href = redirectTo;
    }, 400);
    return;
  }

  // 3. Função Global para Preenchimento Rápido de Demonstração
  window.fillDemoCredentials = function(email, password) {
    if (loginEmail) loginEmail.value = email;
    if (loginPassword) loginPassword.value = password;
    clearFieldErrors();
    hideAlert();
    loginPassword?.focus();
  };

  // 4. Mostrar / Ocultar Senha
  if (togglePasswordBtn && loginPassword && togglePasswordIcon) {
    togglePasswordBtn.addEventListener("click", () => {
      const isPassword = loginPassword.type === "password";
      loginPassword.type = isPassword ? "text" : "password";
      togglePasswordIcon.className = isPassword ? "fa-solid fa-eye-slash" : "fa-solid fa-eye";
      togglePasswordBtn.setAttribute("aria-label", isPassword ? "Ocultar senha" : "Mostrar senha");
    });
  }

  // 5. Limpeza de erros ao digitar
  if (loginEmail) {
    loginEmail.addEventListener("input", () => {
      loginEmail.classList.remove("is-invalid");
      if (emailErrorMsg) {
        emailErrorMsg.classList.remove("active");
        emailErrorMsg.textContent = "";
      }
    });
  }

  if (loginPassword) {
    loginPassword.addEventListener("input", () => {
      loginPassword.classList.remove("is-invalid");
      if (passwordErrorMsg) {
        passwordErrorMsg.classList.remove("active");
        passwordErrorMsg.textContent = "";
      }
    });
  }

  function clearFieldErrors() {
    loginEmail?.classList.remove("is-invalid");
    loginPassword?.classList.remove("is-invalid");
    if (emailErrorMsg) {
      emailErrorMsg.classList.remove("active");
      emailErrorMsg.textContent = "";
    }
    if (passwordErrorMsg) {
      passwordErrorMsg.classList.remove("active");
      passwordErrorMsg.textContent = "";
    }
  }

  function showAlert(message, type = "error") {
    if (!loginAlert || !loginAlertMessage || !loginAlertIcon) return;

    loginAlert.className = `unifit-auth-alert alert-${type}`;
    loginAlertMessage.textContent = message;

    if (type === "error") {
      loginAlertIcon.className = "fa-solid fa-circle-xmark";
    } else {
      loginAlertIcon.className = "fa-solid fa-circle-check";
    }

    loginAlert.style.display = "flex";
  }

  function hideAlert() {
    if (loginAlert) loginAlert.style.display = "none";
  }

  // 6. Submissão do Formulário de Login
  if (loginForm) {
    loginForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      clearFieldErrors();
      hideAlert();

      const emailVal = loginEmail?.value ? loginEmail.value.trim() : "";
      const passwordVal = loginPassword?.value ? loginPassword.value : "";
      const isRememberChecked = rememberMe ? rememberMe.checked : false;

      // Validação do Campo E-mail
      if (!emailVal) {
        loginEmail?.classList.add("is-invalid");
        if (emailErrorMsg) {
          emailErrorMsg.textContent = "Por favor, informe seu e-mail de acesso.";
          emailErrorMsg.classList.add("active");
        }
        loginEmail?.focus();
        return;
      }

      if (window.UniFitValidators && !window.UniFitValidators.isValidEmail(emailVal)) {
        loginEmail?.classList.add("is-invalid");
        if (emailErrorMsg) {
          emailErrorMsg.textContent = "Por favor, insira um e-mail válido (ex: seu.nome@dominio.com).";
          emailErrorMsg.classList.add("active");
        }
        loginEmail?.focus();
        return;
      }

      // Validação do Campo Senha
      if (!passwordVal) {
        loginPassword?.classList.add("is-invalid");
        if (passwordErrorMsg) {
          passwordErrorMsg.textContent = "Por favor, digite a sua senha.";
          passwordErrorMsg.classList.add("active");
        }
        loginPassword?.focus();
        return;
      }

      // Ativa estado de carregamento visual no botão
      setLoading(true);

      try {
        // Tenta autenticação através do serviço oficial (API REST externa ou Fallback local seguro)
        const result = await window.UniFitAuthService.login(emailVal, passwordVal, isRememberChecked);

        if (result.success) {
          showAlert("Login realizado com sucesso! Redirecionando...", "success");

          // Desativa campos para evitar re-envio durante redirecionamento
          if (loginEmail) loginEmail.disabled = true;
          if (loginPassword) loginPassword.disabled = true;

          const urlParams = new URLSearchParams(window.location.search);
          const target = urlParams.get("redirect") || "index.html#dashboard-section";

          setTimeout(() => {
            window.location.href = target;
          }, 600);
        } else {
          setLoading(false);
          showAlert(result.error || "E-mail ou senha incorretos.");
          loginPassword?.focus();
        }
      } catch (err) {
        setLoading(false);
        showAlert(err.message || "Erro de conexão ou credenciais inválidas.");
        loginPassword?.focus();
      }
    });
  }

  function setLoading(isLoading) {
    if (!btnSubmitLogin) return;

    if (isLoading) {
      btnSubmitLogin.classList.add("is-loading");
      btnSubmitLogin.disabled = true;
      if (btnSubmitText) btnSubmitText.textContent = "Autenticando...";
    } else {
      btnSubmitLogin.classList.remove("is-loading");
      btnSubmitLogin.disabled = false;
      if (btnSubmitText) btnSubmitText.textContent = "Entrar na Plataforma";
    }
  }

  // 7. Fluxo de Recuperação de Senha
  if (linkForgotPassword && linkBackToLogin && recoveryContainer && loginForm) {
    linkForgotPassword.addEventListener("click", (e) => {
      e.preventDefault();
      hideAlert();
      loginForm.style.display = "none";
      const demoBox = document.querySelector(".unifit-demo-accounts");
      if (demoBox) demoBox.style.display = "none";
      recoveryContainer.style.display = "block";
      if (recoveryEmail && loginEmail) recoveryEmail.value = loginEmail.value;
      recoveryEmail?.focus();
    });

    linkBackToLogin.addEventListener("click", (e) => {
      e.preventDefault();
      hideAlert();
      recoveryContainer.style.display = "none";
      loginForm.style.display = "block";
      const demoBox = document.querySelector(".unifit-demo-accounts");
      if (demoBox) demoBox.style.display = "block";
      loginEmail?.focus();
    });
  }

  // Etapa 1: Solicitar código de recuperação
  if (recoveryRequestForm) {
    recoveryRequestForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const email = recoveryEmail?.value ? recoveryEmail.value.trim() : "";
      if (!email || (window.UniFitValidators && !window.UniFitValidators.isValidEmail(email))) {
        showAlert("Informe um e-mail válido para recuperação.");
        return;
      }

      const res = await window.UniFitAuthService.requestPasswordReset(email);
      if (res.success) {
        showAlert(res.message, "success");
        if (res.code && recoveryCode) {
          recoveryCode.value = res.code; // Pré-preenche para conveniência na demonstração
        }
        recoveryRequestForm.style.display = "none";
        if (recoveryResetForm) recoveryResetForm.style.display = "block";
        recoveryNewPassword?.focus();
      } else {
        showAlert(res.error || "Não foi possível enviar a recuperação.");
      }
    });
  }

  // Etapa 2: Aplicar nova senha
  if (recoveryResetForm) {
    recoveryResetForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const email = recoveryEmail?.value ? recoveryEmail.value.trim() : "";
      const code = recoveryCode?.value ? recoveryCode.value.trim() : "";
      const newPass = recoveryNewPassword?.value ? recoveryNewPassword.value : "";

      if (!code || !newPass) {
        showAlert("Preencha o código recebido e a sua nova senha.");
        return;
      }

      if (newPass.length < 6) {
        showAlert("A nova senha deve possuir no mínimo 6 caracteres.");
        return;
      }

      const res = await window.UniFitAuthService.resetPassword(email, code, newPass);
      if (res.success) {
        showAlert(res.message, "success");
        setTimeout(() => {
          // Volta para a tela de login com o e-mail preenchido
          recoveryResetForm.style.display = "none";
          recoveryRequestForm.style.display = "block";
          recoveryContainer.style.display = "none";
          loginForm.style.display = "block";
          const demoBox = document.querySelector(".unifit-demo-accounts");
          if (demoBox) demoBox.style.display = "block";
          if (loginEmail) loginEmail.value = email;
          if (loginPassword) {
            loginPassword.value = newPass;
            loginPassword.focus();
          }
        }, 1200);
      } else {
        showAlert(res.error || "Código inválido ou expirado.");
      }
    });
  }

  // 8. Link de Cadastro ("Criar conta gratuitamente")
  const linkSignup = document.getElementById("linkSignup");
  if (linkSignup) {
    linkSignup.addEventListener("click", (e) => {
      e.preventDefault();
      window.location.href = "register.html";
    });
  }
});
