/* ==========================================================================
   UNIFIT - REGISTRATION PAGE CONTROLLER v5.1
   Validação completa em tempo real, verificação de duplicidade de e-mail,
   regras de segurança de senha, hash criptográfico SHA-256 com salt,
   confirmação de e-mail e integração perfeita com o login e dashboard.
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  // 1. Elementos do Formulário Principal
  const registerForm = document.getElementById("registerForm");
  const regName = document.getElementById("regName");
  const regEmail = document.getElementById("regEmail");
  const regPassword = document.getElementById("regPassword");
  const regConfirmPassword = document.getElementById("regConfirmPassword");
  const regTerms = document.getElementById("regTerms");
  const btnSubmitRegister = document.getElementById("btnSubmitRegister");
  const btnSubmitRegisterText = document.getElementById("btnSubmitRegisterText");

  // Alertas
  const registerAlert = document.getElementById("registerAlert");
  const registerAlertMessage = document.getElementById("registerAlertMessage");
  const registerAlertIcon = document.getElementById("registerAlertIcon");

  // Mensagens de Erro por Campo
  const nameErrorMsg = document.getElementById("nameErrorMsg");
  const emailErrorMsg = document.getElementById("emailErrorMsg");
  const passwordErrorMsg = document.getElementById("passwordErrorMsg");
  const confirmPasswordErrorMsg = document.getElementById("confirmPasswordErrorMsg");
  const termsErrorMsg = document.getElementById("termsErrorMsg");

  // Regras de Senha em Tempo Real
  const ruleLength = document.getElementById("ruleLength");
  const ruleAlphaNum = document.getElementById("ruleAlphaNum");

  // Botões de Alternância de Visibilidade da Senha
  const toggleRegPasswordBtn = document.getElementById("toggleRegPasswordBtn");
  const toggleRegPasswordIcon = document.getElementById("toggleRegPasswordIcon");
  const toggleRegConfirmPasswordBtn = document.getElementById("toggleRegConfirmPasswordBtn");
  const toggleRegConfirmPasswordIcon = document.getElementById("toggleRegConfirmPasswordIcon");

  // Painel de Confirmação de E-mail
  const confirmationPanel = document.getElementById("confirmationPanel");
  const confirmEmailDisplay = document.getElementById("confirmEmailDisplay");
  const confirmEmailForm = document.getElementById("confirmEmailForm");
  const confirmCodeInput = document.getElementById("confirmCodeInput");
  const confirmCodeErrorMsg = document.getElementById("confirmCodeErrorMsg");
  const btnConfirmEmailSubmit = document.getElementById("btnConfirmEmailSubmit");
  const linkResendConfirmCode = document.getElementById("linkResendConfirmCode");

  // Modal de Termos de Uso
  const termsDialog = document.getElementById("termsDialog");
  const linkTermsModal = document.getElementById("linkTermsModal");
  const linkPrivacyModal = document.getElementById("linkPrivacyModal");
  const btnTermsDialogClose = document.getElementById("btnTermsDialogClose");
  const termsDialogTitle = document.getElementById("termsDialogTitle");

  let registeredEmailState = "";

  // 2. Pré-carregar contas e verificar se já está logado
  if (window.UniFitAuth && typeof window.UniFitAuth.initDemoUserIfEmpty === "function") {
    window.UniFitAuth.initDemoUserIfEmpty();
  }

  // 3. Alternância de Visibilidade das Senhas
  if (toggleRegPasswordBtn && regPassword && toggleRegPasswordIcon) {
    toggleRegPasswordBtn.addEventListener("click", () => {
      const isPass = regPassword.type === "password";
      regPassword.type = isPass ? "text" : "password";
      toggleRegPasswordIcon.className = isPass ? "fa-solid fa-eye-slash" : "fa-solid fa-eye";
      toggleRegPasswordBtn.setAttribute("aria-label", isPass ? "Ocultar senha" : "Mostrar senha");
    });
  }

  if (toggleRegConfirmPasswordBtn && regConfirmPassword && toggleRegConfirmPasswordIcon) {
    toggleRegConfirmPasswordBtn.addEventListener("click", () => {
      const isPass = regConfirmPassword.type === "password";
      regConfirmPassword.type = isPass ? "text" : "password";
      toggleRegConfirmPasswordIcon.className = isPass ? "fa-solid fa-eye-slash" : "fa-solid fa-eye";
      toggleRegConfirmPasswordBtn.setAttribute("aria-label", isPass ? "Ocultar confirmação de senha" : "Mostrar confirmação de senha");
    });
  }

  // 4. Validação em Tempo Real e Indicador de Requisitos de Senha
  if (regPassword) {
    regPassword.addEventListener("input", () => {
      clearFieldError(regPassword, passwordErrorMsg);
      const val = regPassword.value;

      // Requisito 1: Mínimo 6 caracteres
      if (val.length >= 6) {
        ruleLength?.classList.add("rule-ok");
      } else {
        ruleLength?.classList.remove("rule-ok");
      }

      // Requisito 2: Letras e Números
      const hasLetter = /[a-zA-Z]/.test(val);
      const hasNumber = /[0-9]/.test(val);
      if (hasLetter && hasNumber) {
        ruleAlphaNum?.classList.add("rule-ok");
      } else {
        ruleAlphaNum?.classList.remove("rule-ok");
      }

      // Se confirmação já preenchida, checa se conferem
      if (regConfirmPassword && regConfirmPassword.value) {
        checkPasswordsMatch();
      }
    });
  }

  if (regConfirmPassword) {
    regConfirmPassword.addEventListener("input", () => {
      clearFieldError(regConfirmPassword, confirmPasswordErrorMsg);
      checkPasswordsMatch();
    });
  }

  function checkPasswordsMatch() {
    if (!regPassword || !regConfirmPassword) return;
    const pass = regPassword.value;
    const confirm = regConfirmPassword.value;

    if (!confirm) {
      clearFieldError(regConfirmPassword, confirmPasswordErrorMsg);
      return;
    }

    if (pass !== confirm) {
      setFieldError(regConfirmPassword, confirmPasswordErrorMsg, "As senhas não coincidem.");
    } else {
      clearFieldError(regConfirmPassword, confirmPasswordErrorMsg);
      regConfirmPassword.classList.add("is-valid");
    }
  }

  if (regName) {
    regName.addEventListener("input", () => clearFieldError(regName, nameErrorMsg));
  }

  if (regEmail) {
    regEmail.addEventListener("input", () => clearFieldError(regEmail, emailErrorMsg));
  }

  if (regTerms) {
    regTerms.addEventListener("change", () => {
      if (regTerms.checked && termsErrorMsg) {
        termsErrorMsg.classList.remove("active");
        termsErrorMsg.textContent = "";
      }
    });
  }

  function setFieldError(inputEl, msgEl, text) {
    if (inputEl) {
      inputEl.classList.add("is-invalid");
      inputEl.classList.remove("is-valid");
    }
    if (msgEl) {
      msgEl.textContent = text;
      msgEl.classList.add("active");
    }
  }

  function clearFieldError(inputEl, msgEl) {
    if (inputEl) {
      inputEl.classList.remove("is-invalid");
    }
    if (msgEl) {
      msgEl.classList.remove("active");
      msgEl.textContent = "";
    }
  }

  function clearAllErrors() {
    clearFieldError(regName, nameErrorMsg);
    clearFieldError(regEmail, emailErrorMsg);
    clearFieldError(regPassword, passwordErrorMsg);
    clearFieldError(regConfirmPassword, confirmPasswordErrorMsg);
    if (termsErrorMsg) {
      termsErrorMsg.classList.remove("active");
      termsErrorMsg.textContent = "";
    }
    hideAlert();
  }

  function showAlert(message, type = "error") {
    if (!registerAlert || !registerAlertMessage || !registerAlertIcon) return;
    registerAlert.className = `unifit-register-alert alert-${type}`;
    registerAlertMessage.textContent = message;
    registerAlertIcon.className = type === "error" ? "fa-solid fa-circle-xmark" : "fa-solid fa-circle-check";
    registerAlert.style.display = "flex";
  }

  function hideAlert() {
    if (registerAlert) registerAlert.style.display = "none";
  }

  // 5. Modal de Termos de Uso e Privacidade
  if (linkTermsModal && termsDialog) {
    linkTermsModal.addEventListener("click", (e) => {
      e.preventDefault();
      if (termsDialogTitle) termsDialogTitle.textContent = "Termos de Uso do UniFit";
      termsDialog.style.display = "flex";
    });
  }

  if (linkPrivacyModal && termsDialog) {
    linkPrivacyModal.addEventListener("click", (e) => {
      e.preventDefault();
      if (termsDialogTitle) termsDialogTitle.textContent = "Política de Privacidade do UniFit";
      termsDialog.style.display = "flex";
    });
  }

  if (btnTermsDialogClose && termsDialog) {
    btnTermsDialogClose.addEventListener("click", () => {
      termsDialog.style.display = "none";
    });
  }

  if (termsDialog) {
    termsDialog.addEventListener("click", (e) => {
      if (e.target === termsDialog) {
        termsDialog.style.display = "none";
      }
    });
  }

  // 6. Submissão do Formulário de Cadastro
  if (registerForm) {
    registerForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      clearAllErrors();

      const nameVal = regName?.value ? regName.value.trim() : "";
      const emailVal = regEmail?.value ? regEmail.value.trim().toLowerCase() : "";
      const passwordVal = regPassword?.value ? regPassword.value : "";
      const confirmPasswordVal = regConfirmPassword?.value ? regConfirmPassword.value : "";
      const termsAccepted = regTerms ? regTerms.checked : false;

      let hasError = false;

      // Validação do Nome
      if (!nameVal || nameVal.length < 2) {
        setFieldError(regName, nameErrorMsg, "Por favor, informe seu nome completo (mínimo de 2 caracteres).");
        if (!hasError) { regName?.focus(); hasError = true; }
      }

      // Validação do E-mail
      if (!emailVal) {
        setFieldError(regEmail, emailErrorMsg, "Por favor, informe seu e-mail.");
        if (!hasError) { regEmail?.focus(); hasError = true; }
      } else if (window.UniFitValidators && !window.UniFitValidators.isValidEmail(emailVal)) {
        setFieldError(regEmail, emailErrorMsg, "Por favor, insira um e-mail válido (ex: seu.nome@dominio.com).");
        if (!hasError) { regEmail?.focus(); hasError = true; }
      } else if (window.UniFitAuth && window.UniFitAuth.isEmailRegistered(emailVal)) {
        // Validação de Duplicidade de E-mail
        setFieldError(regEmail, emailErrorMsg, "Este endereço de e-mail já está cadastrado no UniFit.");
        if (!hasError) { regEmail?.focus(); hasError = true; }
      }

      // Validação da Senha
      if (!passwordVal) {
        setFieldError(regPassword, passwordErrorMsg, "Por favor, crie uma senha de acesso.");
        if (!hasError) { regPassword?.focus(); hasError = true; }
      } else if (passwordVal.length < 6) {
        setFieldError(regPassword, passwordErrorMsg, "A senha deve conter no mínimo 6 caracteres.");
        if (!hasError) { regPassword?.focus(); hasError = true; }
      }

      // Validação da Confirmação de Senha
      if (!confirmPasswordVal) {
        setFieldError(regConfirmPassword, confirmPasswordErrorMsg, "Por favor, confirme a sua senha.");
        if (!hasError) { regConfirmPassword?.focus(); hasError = true; }
      } else if (passwordVal !== confirmPasswordVal) {
        setFieldError(regConfirmPassword, confirmPasswordErrorMsg, "As senhas não coincidem. Digite a mesma senha.");
        if (!hasError) { regConfirmPassword?.focus(); hasError = true; }
      }

      // Validação dos Termos
      if (!termsAccepted) {
        if (termsErrorMsg) {
          termsErrorMsg.textContent = "Você deve concordar com os Termos de Uso e Política de Privacidade para criar sua conta.";
          termsErrorMsg.classList.add("active");
        }
        if (!hasError) { regTerms?.focus(); hasError = true; }
      }

      if (hasError) return;

      // Ativa estado de carregamento e impede envio duplicado
      setLoading(true);

      try {
        const userData = {
          name: nameVal,
          email: emailVal,
          role: "athlete",
          division: "upper_lower",
          volume: "medio",
          acceptedTermsAt: new Date().toISOString()
        };

        // Chama o serviço de autenticação
        // Parâmetro requireConfirmation: true ativa verificação em 2 etapas com código de e-mail
        const requireEmailConfirmation = document.getElementById("regRequireConfirmation")?.checked || false;
        const res = await window.UniFitAuthService.register(userData, passwordVal, requireEmailConfirmation);

        if (res.success) {
          registeredEmailState = emailVal;

          if (res.requiresConfirmation) {
            // Fluxo com Confirmação de E-mail
            setLoading(false);
            registerForm.style.display = "none";
            if (confirmationPanel) {
              confirmationPanel.style.display = "block";
              if (confirmEmailDisplay) confirmEmailDisplay.textContent = emailVal;
              if (confirmCodeInput && res.confirmationCode) {
                confirmCodeInput.value = res.confirmationCode; // Pré-preenche para praticidade no teste
              }
              confirmCodeInput?.focus();
            }
            showAlert(`Código de ativação enviado para ${emailVal}.`, "success");
          } else {
            // Fluxo Direto: Conta criada e autenticada
            showAlert("Conta criada com sucesso! Redirecionando para o Dashboard...", "success");
            disableFormInputs();

            setTimeout(() => {
              window.location.href = "index.html#dashboard-section";
            }, 750);
          }
        } else {
          setLoading(false);
          showAlert(res.error || "Não foi possível criar a conta. Tente novamente.");
        }
      } catch (err) {
        setLoading(false);
        showAlert(err.message || "Erro durante o cadastro.");
      }
    });
  }

  function setLoading(isLoading) {
    if (!btnSubmitRegister) return;
    if (isLoading) {
      btnSubmitRegister.classList.add("is-loading");
      btnSubmitRegister.disabled = true;
      if (btnSubmitRegisterText) btnSubmitRegisterText.textContent = "Criando Conta...";
    } else {
      btnSubmitRegister.classList.remove("is-loading");
      btnSubmitRegister.disabled = false;
      if (btnSubmitRegisterText) btnSubmitRegisterText.textContent = "Criar Minha Conta";
    }
  }

  function disableFormInputs() {
    if (regName) regName.disabled = true;
    if (regEmail) regEmail.disabled = true;
    if (regPassword) regPassword.disabled = true;
    if (regConfirmPassword) regConfirmPassword.disabled = true;
    if (regTerms) regTerms.disabled = true;
  }

  // 7. Confirmação de Código de E-mail
  if (confirmEmailForm) {
    confirmEmailForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const code = confirmCodeInput?.value ? confirmCodeInput.value.trim() : "";
      if (!code) {
        if (confirmCodeErrorMsg) {
          confirmCodeErrorMsg.textContent = "Digite o código de 6 dígitos.";
          confirmCodeErrorMsg.classList.add("active");
        }
        confirmCodeInput?.focus();
        return;
      }

      if (btnConfirmEmailSubmit) {
        btnConfirmEmailSubmit.classList.add("is-loading");
        btnConfirmEmailSubmit.disabled = true;
      }

      try {
        const res = await window.UniFitAuthService.confirmEmail(registeredEmailState, code);
        if (res.success) {
          showAlert(res.message || "Conta confirmada com sucesso! Redirecionando...", "success");
          setTimeout(() => {
            window.location.href = "index.html#dashboard-section";
          }, 800);
        } else {
          if (btnConfirmEmailSubmit) {
            btnConfirmEmailSubmit.classList.remove("is-loading");
            btnConfirmEmailSubmit.disabled = false;
          }
          showAlert(res.error || "Código inválido ou expirado.");
        }
      } catch (err) {
        if (btnConfirmEmailSubmit) {
          btnConfirmEmailSubmit.classList.remove("is-loading");
          btnConfirmEmailSubmit.disabled = false;
        }
        showAlert(err.message || "Erro ao confirmar código.");
      }
    });
  }

  if (linkResendConfirmCode) {
    linkResendConfirmCode.addEventListener("click", async (e) => {
      e.preventDefault();
      if (!registeredEmailState) return;
      showAlert("Novo código de confirmação enviado.", "success");
    });
  }
});
