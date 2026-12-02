/* ==========================================================================
   UNIFIT AUTHENTICATION & USER PROFILE ENGINE v5.2
   - Separação estrita de dados por usuário (via UniFitStorage.setForUser/getForUser)
   - Sem auto-login demonstrativo para visitantes
   - Hashing SHA-256 com Salt via Web Crypto API
   - Proteção contra escalação de privilégios (role/plan protegidos)
   - Controle de sessão (Lembrar-me / Expiração) e Recuperação de Senha
   ========================================================================== */

class UniFitAuth {
  static STORAGE_KEYS = {
    USER: "unifit_user",
    TOKEN: "unifit_token",
    SESSION_TOKEN: "unifit_session_token",
    CREDENTIALS: "unifit_auth_credentials",
    PLAN: "unifit_workout_plan",
    HISTORY: "unifit_history",
    MEASUREMENTS: "unifit_measurements",
    GAMIFICATION: "unifit_gamification",
    RESET_TOKENS: "unifit_password_resets",
    CONFIRMATIONS: "unifit_email_confirmations"
  };

  /**
   * Hash criptográfico SHA-256 com salt (não armazena senhas em texto puro).
   * Nota de arquitetura: Em ambiente com servidor Node.js/backend dedicado,
   * utilizar Argon2id ou bcrypt no servidor.
   */
  static async hashPassword(password, salt) {
    const raw = (salt || "") + password;
    if (typeof window !== "undefined" && window.crypto && window.crypto.subtle) {
      try {
        const msgBuffer = new TextEncoder().encode(raw);
        const hashBuffer = await window.crypto.subtle.digest("SHA-256", msgBuffer);
        const hashArray = Array.from(new Uint8Array(hashBuffer));
        return hashArray.map(b => b.toString(16).padStart(2, "0")).join("");
      } catch (e) {
        console.warn("[UniFitAuth] Fallback no hashing:", e);
      }
    }
    let h1 = 0xdeadbeef, h2 = 0x41c64e6d;
    for (let i = 0; i < raw.length; i++) {
      const ch = raw.charCodeAt(i);
      h1 = Math.imul(h1 ^ ch, 2654435761);
      h2 = Math.imul(h2 ^ ch, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(16).padStart(16, "0");
  }

  /**
   * Semeia contas opcionais de demonstração sem iniciar sessão automática para visitantes.
   */
  static initDemoUserIfEmpty() {
    if (!window.UniFitStorage) return;

    let credentials = window.UniFitStorage.get(this.STORAGE_KEYS.CREDENTIALS, null);
    if (!credentials || typeof credentials !== "object") {
      credentials = {};
    }

    let credsChanged = false;
    if (!credentials["carlos@unifit.com"]) {
      credentials["carlos@unifit.com"] = {
        id: "usr_demo_carlos",
        email: "carlos@unifit.com",
        name: "Carlos Eduardo (Demo)",
        salt: "unifit_salt_carlos",
        passwordHash: "9b7475ed2e0e26900ca33436512901f0546b78ade00a74a6ee892f0fb6fcdcbc",
        role: "athlete",
        plan: "pro_elite",
        status: "Ativo",
        isDemoAccount: true,
        createdAt: "2026-01-15T00:00:00.000Z"
      };
      credsChanged = true;
    }

    if (!credentials["admin@unifit.app"]) {
      credentials["admin@unifit.app"] = {
        id: "usr_demo_admin_app",
        email: "admin@unifit.app",
        name: "Administrador UniFit (Demo)",
        salt: "unifit_salt_admin",
        passwordHash: "632d4a200b5380c87743a5ce22486b93c92907a69c8f70e07352c22a3adee2ce",
        role: "admin",
        plan: "personal",
        status: "Ativo",
        isDemoAccount: true,
        createdAt: "2026-01-10T00:00:00.000Z"
      };
      credsChanged = true;
    }

    if (!credentials["admin@unifit.com"]) {
      credentials["admin@unifit.com"] = {
        id: "usr_demo_admin_com",
        email: "admin@unifit.com",
        name: "Administrador UniFit (Demo)",
        salt: "unifit_salt_admin",
        passwordHash: "632d4a200b5380c87743a5ce22486b93c92907a69c8f70e07352c22a3adee2ce",
        role: "admin",
        plan: "personal",
        status: "Ativo",
        isDemoAccount: true,
        createdAt: "2026-01-10T00:00:00.000Z"
      };
      credsChanged = true;
    }

    if (credsChanged) {
      window.UniFitStorage.set(this.STORAGE_KEYS.CREDENTIALS, credentials);
    }

    // Semeia dados isolados da conta demonstrativa Carlos apenas se ainda não existirem
    if (!window.UniFitStorage.getForUser("carlos@unifit.com", this.STORAGE_KEYS.USER, null)) {
      const demoUser = {
        name: "Carlos Eduardo (Demo)",
        email: "carlos@unifit.com",
        age: 26,
        gender: "Masculino",
        height: 178,
        weight: 76.5,
        experience: "Intermediário",
        goal: "Hipertrofia",
        division: "upper_lower",
        volume: "medio",
        daysPerWeek: 4,
        timePerWorkout: 60,
        location: "Academia",
        equipments: ["Barra", "Halteres", "Máquina", "Polia", "Peso Corporal"],
        priorities: ["Peito", "Costas"],
        injuries: ["Nenhuma"],
        plan: "Pro Elite (Demonstração)",
        role: "athlete",
        isDemoAccount: true,
        joinedDate: "2026-01-15"
      };

      window.UniFitStorage.setForUser("carlos@unifit.com", this.STORAGE_KEYS.USER, demoUser);

      if (window.UniFitAlgorithm) {
        const initialPlan = UniFitAlgorithm.generateWorkoutPlan(demoUser);
        window.UniFitStorage.setForUser("carlos@unifit.com", this.STORAGE_KEYS.PLAN, initialPlan);
      }

      const initialHistory = [
        {
          id: "hist_demo_101",
          date: "2026-10-28",
          workoutTitle: "Upper A (Peito, Costas, Ombros e Braços)",
          durationMinutes: 52,
          totalSetsPlanned: 18,
          completedSetsCount: 18,
          exercisesCompleted: 5,
          totalTonnageKg: 4200,
          xpEarned: 180,
          details: [
            { id: "supino_reto_barra", name: "Supino Reto com Barra", category: "Peito", setsCompleted: 4, weightUsed: 40, repsDone: 10 },
            { id: "puxada_frente_polia", name: "Puxada Aberta na Polia (Lat Pulldown)", category: "Costas", setsCompleted: 4, weightUsed: 50, repsDone: 10 },
            { id: "desenvolvimento_halteres", name: "Desenvolvimento de Ombros com Halteres", category: "Ombros", setsCompleted: 3, weightUsed: 18, repsDone: 10 }
          ]
        },
        {
          id: "hist_demo_102",
          date: "2026-10-26",
          workoutTitle: "Lower A (Quadríceps, Glúteos e Panturrilhas)",
          durationMinutes: 58,
          totalSetsPlanned: 18,
          completedSetsCount: 18,
          exercisesCompleted: 5,
          totalTonnageKg: 5100,
          xpEarned: 195,
          details: [
            { id: "leg_press_45", name: "Leg Press 45°", category: "Pernas", setsCompleted: 4, weightUsed: 140, repsDone: 10 }
          ]
        }
      ];
      window.UniFitStorage.setForUser("carlos@unifit.com", this.STORAGE_KEYS.HISTORY, initialHistory);

      const initialMeasurements = [
        { id: "meas_demo_1", date: "2026-08-01", weight: 79.0, arm: 37.0, chest: 100, waist: 84, hips: 98, legs: 58, calves: 37, bodyFat: 17.5 },
        { id: "meas_demo_2", date: "2026-09-01", weight: 77.8, arm: 37.5, chest: 101, waist: 82, hips: 97, legs: 59, calves: 37.5, bodyFat: 16.2 },
        { id: "meas_demo_3", date: "2026-10-01", weight: 76.5, arm: 38.2, chest: 102, waist: 80, hips: 96, legs: 60, calves: 38, bodyFat: 15.0 }
      ];
      window.UniFitStorage.setForUser("carlos@unifit.com", this.STORAGE_KEYS.MEASUREMENTS, initialMeasurements);

      const initialPRs = {
        "supino_reto_barra": { maxWeight: 40, bestSet: "40 kg × 10 reps", maxVolume: 400, updatedAt: "2026-10-28" },
        "leg_press_45": { maxWeight: 140, bestSet: "140 kg × 10 reps", maxVolume: 1400, updatedAt: "2026-10-26" },
        "puxada_frente_polia": { maxWeight: 50, bestSet: "50 kg × 10 reps", maxVolume: 500, updatedAt: "2026-10-28" }
      };
      window.UniFitStorage.setForUser("carlos@unifit.com", "unifit_personal_records", initialPRs);
      window.UniFitStorage.setForUser("carlos@unifit.com", "unifit_pr_history", [
        { date: "2026-10-28", exerciseId: "supino_reto_barra", exerciseName: "Supino Reto com Barra", weightKg: 40, reps: 10 },
        { date: "2026-10-28", exerciseId: "puxada_frente_polia", exerciseName: "Puxada Aberta na Polia", weightKg: 50, reps: 10 },
        { date: "2026-10-26", exerciseId: "leg_press_45", exerciseName: "Leg Press 45°", weightKg: 140, reps: 10 }
      ]);

      window.UniFitStorage.setForUser("carlos@unifit.com", "unifit_subscription", {
        planId: "pro_elite",
        planName: "Pro Elite (Demonstração)",
        status: "active",
        isDemo: true,
        renewsAt: new Date(Date.now() + 30 * 86400000).toLocaleDateString("pt-BR"),
        paymentMethod: "Sandbox Demo",
        autoRenew: false
      });

      window.UniFitStorage.setForUser("carlos@unifit.com", "unifit_gamification", {
        xp: 375,
        streakDays: 0,
        maxStreakDays: 2,
        unlockedBadges: ["primeiro_passo", "primeiro_recorde", "medidas_registradas"],
        badgeUnlockDates: {
          primeiro_passo: "26/10/2026",
          primeiro_recorde: "26/10/2026",
          medidas_registradas: "01/08/2026"
        },
        processedWorkoutIds: ["hist_demo_101", "hist_demo_102"],
        rewardedMissions: []
      });
    }

    // Garante perfil básico para as contas administrativas de demonstração
    ["admin@unifit.app", "admin@unifit.com"].forEach(adminEmail => {
      if (!window.UniFitStorage.getForUser(adminEmail, this.STORAGE_KEYS.USER, null)) {
        const adminProfile = {
          name: "Administrador UniFit (Demo)",
          email: adminEmail,
          age: 30,
          gender: "Masculino",
          height: 180,
          weight: 80,
          experience: "Avançado",
          goal: "Hipertrofia",
          division: "ppl",
          volume: "medio",
          daysPerWeek: 5,
          timePerWorkout: 60,
          location: "Academia",
          equipments: ["Barra", "Halteres", "Máquina", "Polia", "Peso Corporal"],
          priorities: ["Costas", "Peito"],
          injuries: ["Nenhuma"],
          plan: "Personal & Coach (Demonstração)",
          role: "admin",
          isDemoAccount: true,
          joinedDate: "2026-01-10"
        };
        window.UniFitStorage.setForUser(adminEmail, this.STORAGE_KEYS.USER, adminProfile);
        if (window.UniFitAlgorithm) {
          window.UniFitStorage.setForUser(adminEmail, this.STORAGE_KEYS.PLAN, UniFitAlgorithm.generateWorkoutPlan(adminProfile));
        }
        window.UniFitStorage.setForUser(adminEmail, "unifit_subscription", {
          planId: "personal",
          planName: "Personal & Coach (Demonstração)",
          status: "active",
          isDemo: true,
          renewsAt: new Date(Date.now() + 30 * 86400000).toLocaleDateString("pt-BR"),
          paymentMethod: "Admin Demo",
          autoRenew: false
        });
      }
    });
  }

  static getSessionInfo() {
    if (!window.UniFitStorage) return null;
    const token = window.UniFitStorage.getSessionToken();
    if (!token) return null;

    try {
      const decoded = JSON.parse(atob(token));
      if (!decoded || !decoded.email) return null;
      if (decoded.exp && decoded.exp < Date.now()) {
        return null;
      }

      const cleanEmail = decoded.email.trim().toLowerCase();
      const credentials = window.UniFitStorage.get(this.STORAGE_KEYS.CREDENTIALS, {});
      const credRecord = credentials[cleanEmail];
      if (!credRecord || credRecord.status !== "Ativo") {
        return null;
      }

      return {
        ...decoded,
        email: cleanEmail,
        role: credRecord.role || "athlete"
      };
    } catch (e) {
      return null;
    }
  }

  static getCurrentUser() {
    const session = this.getSessionInfo();
    if (!session) return null;
    const user = window.UniFitStorage.getForUser(session.email, this.STORAGE_KEYS.USER, null);
    if (!user) return null;
    // Garante que role autoritativa vem da credencial e não de alteração manual no perfil
    return {
      ...user,
      email: session.email,
      role: session.role
    };
  }

  static isAuthenticated() {
    const token = window.UniFitStorage ? window.UniFitStorage.getSessionToken() : null;
    if (!token) return false;
    const session = this.getSessionInfo();
    if (!session) {
      // Token expirado, conta inativa ou excluída -> limpa tokens sem loop de reload
      window.UniFitStorage.clearSessionTokens();
      return false;
    }
    return true;
  }

  /**
   * Autenticação com verificação criptográfica de credenciais e controle de sessão.
   */
  static async login(email, password, rememberMe = false) {
    if (!email || !password) {
      throw new Error("Por favor, preencha o e-mail e a senha.");
    }

    const cleanEmail = String(email).trim().toLowerCase();

    if (window.UniFitValidators && !window.UniFitValidators.isValidEmail(cleanEmail)) {
      throw new Error("Por favor, informe um endereço de e-mail válido.");
    }

    this.initDemoUserIfEmpty();
    const credentials = window.UniFitStorage.get(this.STORAGE_KEYS.CREDENTIALS, {});
    const credRecord = credentials[cleanEmail];

    if (!credRecord) {
      throw new Error("E-mail ou senha incorretos.");
    }

    if (credRecord.status === "Pendente") {
      throw new Error("Sua conta aguarda confirmação de e-mail antes do primeiro acesso.");
    }

    if (credRecord.status === "Inativo") {
      throw new Error("Esta conta está desativada. Entre em contato com o administrador.");
    }

    const computedHash = await this.hashPassword(password, credRecord.salt);
    if (computedHash !== credRecord.passwordHash) {
      throw new Error("E-mail ou senha incorretos.");
    }

    // Lembrar-me: 30 dias persistido em localStorage; Caso contrário: 8 horas em sessionStorage
    const expiresInMs = rememberMe ? 30 * 86400000 : 8 * 3600000;
    const tokenPayload = {
      id: credRecord.id || "usr_" + Math.random().toString(36).substring(2, 9),
      email: credRecord.email,
      role: credRecord.role || "athlete",
      rememberMe: !!rememberMe,
      exp: Date.now() + expiresInMs,
      issuedAt: Date.now()
    };

    const token = btoa(JSON.stringify(tokenPayload));
    window.UniFitStorage.setSessionToken(token, !!rememberMe);

    // Garante que perfil e plano existem na área isolada desse usuário
    let userProfile = window.UniFitStorage.getForUser(cleanEmail, this.STORAGE_KEYS.USER, null);
    if (!userProfile) {
      userProfile = {
        name: credRecord.name || "Atleta UniFit",
        email: cleanEmail,
        age: 26,
        gender: "Masculino",
        height: 175,
        weight: 72,
        experience: "Intermediário",
        goal: "Hipertrofia",
        division: "upper_lower",
        volume: "medio",
        daysPerWeek: 4,
        timePerWorkout: 60,
        location: "Academia",
        equipments: ["Barra", "Halteres", "Máquina", "Polia", "Peso Corporal"],
        priorities: [],
        injuries: ["Nenhuma"],
        plan: credRecord.role === "admin" ? "Personal & Coach (Demonstração)" : "UniFit Gratuito",
        role: credRecord.role || "athlete",
        joinedDate: credRecord.createdAt ? credRecord.createdAt.split("T")[0] : new Date().toISOString().split("T")[0]
      };
      window.UniFitStorage.setForUser(cleanEmail, this.STORAGE_KEYS.USER, userProfile);
    }

    if (!window.UniFitStorage.getForUser(cleanEmail, this.STORAGE_KEYS.PLAN, null) && window.UniFitAlgorithm) {
      const plan = UniFitAlgorithm.generateWorkoutPlan(userProfile);
      window.UniFitStorage.setForUser(cleanEmail, this.STORAGE_KEYS.PLAN, plan);
    }

    return {
      success: true,
      token,
      user: { ...userProfile, role: credRecord.role || "athlete" }
    };
  }

  static isEmailRegistered(email) {
    if (!email) return false;
    this.initDemoUserIfEmpty();
    const cleanEmail = email.trim().toLowerCase();
    const credentials = window.UniFitStorage.get(this.STORAGE_KEYS.CREDENTIALS, {});
    return !!credentials[cleanEmail];
  }

  /**
   * Registra nova conta com isolamento total por usuário e hash SHA-256 + salt.
   */
  static async register(userData, rawPassword, requireConfirmation = false) {
    if (!userData || !userData.name || userData.name.trim().length < 2) {
      throw new Error("Por favor, informe seu nome completo (mínimo de 2 caracteres).");
    }

    if (!userData.email) {
      throw new Error("Por favor, informe seu e-mail.");
    }

    const cleanEmail = userData.email.trim().toLowerCase();

    if (window.UniFitValidators && !window.UniFitValidators.isValidEmail(cleanEmail)) {
      throw new Error("Por favor, informe um endereço de e-mail válido.");
    }

    if (!rawPassword || rawPassword.length < 6) {
      throw new Error("A senha deve conter no mínimo 6 caracteres.");
    }

    this.initDemoUserIfEmpty();

    const credentials = window.UniFitStorage.get(this.STORAGE_KEYS.CREDENTIALS, {});
    if (credentials[cleanEmail]) {
      throw new Error("Este endereço de e-mail já está cadastrado no UniFit.");
    }

    // Novos usuários sempre iniciam como athlete e plano gratuito (sem auto-escalação)
    const profileData = {
      name: userData.name.trim(),
      email: cleanEmail,
      age: parseInt(userData.age) || 26,
      gender: userData.gender || "Masculino",
      height: parseFloat(userData.height) || 175,
      weight: parseFloat(userData.weight) || 72,
      experience: userData.experience || "Iniciante",
      goal: userData.goal || "Hipertrofia",
      division: userData.division || "full_body",
      volume: userData.volume || "medio",
      daysPerWeek: parseInt(userData.daysPerWeek) || 3,
      timePerWorkout: parseInt(userData.timePerWorkout) || 60,
      location: userData.location || "Academia",
      equipments: Array.isArray(userData.equipments) && userData.equipments.length > 0
        ? userData.equipments
        : (userData.location === "Casa" ? ["Peso Corporal", "Halteres"] : ["Barra", "Halteres", "Máquina", "Polia", "Peso Corporal"]),
      priorities: Array.isArray(userData.priorities) ? userData.priorities : [],
      injuries: (Array.isArray(userData.injuries) && userData.injuries.length > 0) ? userData.injuries : ["Nenhuma"],
      plan: "UniFit Gratuito",
      role: "athlete",
      acceptedTermsAt: userData.acceptedTermsAt || new Date().toISOString(),
      joinedDate: new Date().toISOString().split("T")[0]
    };

    const salt = "salt_" + Math.random().toString(36).substring(2, 10);
    const passwordHash = await this.hashPassword(rawPassword, salt);
    const initialStatus = requireConfirmation ? "Pendente" : "Ativo";
    const userId = "usr_" + Date.now() + "_" + Math.random().toString(36).substring(2, 6);

    credentials[cleanEmail] = {
      id: userId,
      email: cleanEmail,
      name: profileData.name,
      salt,
      passwordHash,
      role: "athlete",
      plan: "free",
      status: initialStatus,
      createdAt: new Date().toISOString()
    };
    window.UniFitStorage.set(this.STORAGE_KEYS.CREDENTIALS, credentials);

    // Semeia armazenamento isolado da nova conta
    window.UniFitStorage.setForUser(cleanEmail, this.STORAGE_KEYS.USER, profileData);
    window.UniFitStorage.setForUser(cleanEmail, "unifit_subscription", {
      planId: "free",
      planName: "UniFit Gratuito",
      status: "active",
      isDemo: false,
      renewsAt: "Sem expiração",
      paymentMethod: "Plano Gratuito",
      autoRenew: false
    });
    window.UniFitStorage.setForUser(cleanEmail, this.STORAGE_KEYS.HISTORY, []);
    window.UniFitStorage.setForUser(cleanEmail, this.STORAGE_KEYS.MEASUREMENTS, []);
    window.UniFitStorage.setForUser(cleanEmail, "unifit_personal_records", {});
    window.UniFitStorage.setForUser(cleanEmail, "unifit_pr_history", []);
    window.UniFitStorage.setForUser(cleanEmail, "unifit_evolution_photos", []);
    window.UniFitStorage.setForUser(cleanEmail, this.STORAGE_KEYS.GAMIFICATION, {
      xp: 0,
      streakDays: 0,
      maxStreakDays: 0,
      unlockedBadges: [],
      badgeUnlockDates: {},
      processedWorkoutIds: [],
      rewardedMissions: []
    });
    window.UniFitStorage.setForUser(cleanEmail, "unifit_notifications", [
      {
        id: "notif_welcome_" + Date.now(),
        title: "Conta Criada com Sucesso!",
        message: `Bem-vindo(a), ${profileData.name.split(" ")[0]}! Configure sua ficha e registre seu primeiro treino.`,
        date: new Date().toLocaleDateString("pt-BR"),
        read: false,
        type: "info"
      }
    ]);

    if (window.UniFitAlgorithm) {
      const newPlan = UniFitAlgorithm.generateWorkoutPlan(profileData);
      window.UniFitStorage.setForUser(cleanEmail, this.STORAGE_KEYS.PLAN, newPlan);
    }

    if (requireConfirmation) {
      const confirmations = window.UniFitStorage.get(this.STORAGE_KEYS.CONFIRMATIONS, {});
      const code = Math.floor(100000 + Math.random() * 900000).toString();
      confirmations[cleanEmail] = {
        code,
        exp: Date.now() + 24 * 3600 * 1000,
        createdAt: Date.now()
      };
      window.UniFitStorage.set(this.STORAGE_KEYS.CONFIRMATIONS, confirmations);

      return {
        success: true,
        requiresConfirmation: true,
        email: cleanEmail,
        confirmationCode: code,
        message: `Código de confirmação gerado para ${cleanEmail}.`
      };
    }

    const token = btoa(JSON.stringify({
      id: userId,
      email: cleanEmail,
      role: "athlete",
      rememberMe: false,
      exp: Date.now() + 8 * 3600000,
      issuedAt: Date.now()
    }));
    window.UniFitStorage.setSessionToken(token, false);

    return {
      success: true,
      requiresConfirmation: false,
      token,
      user: profileData
    };
  }

  static async confirmEmail(email, code) {
    if (!email || !code) {
      throw new Error("Informe o e-mail e o código de confirmação.");
    }

    const cleanEmail = email.trim().toLowerCase();
    const confirmations = window.UniFitStorage.get(this.STORAGE_KEYS.CONFIRMATIONS, {});
    const record = confirmations[cleanEmail];

    if (!record || record.code !== String(code).trim()) {
      throw new Error("Código de confirmação inválido.");
    }

    if (record.exp < Date.now()) {
      throw new Error("Código de confirmação expirado.");
    }

    const credentials = window.UniFitStorage.get(this.STORAGE_KEYS.CREDENTIALS, {});
    const cred = credentials[cleanEmail];
    if (!cred) {
      throw new Error("Cadastro não encontrado.");
    }

    cred.status = "Ativo";
    cred.emailConfirmedAt = new Date().toISOString();
    window.UniFitStorage.set(this.STORAGE_KEYS.CREDENTIALS, credentials);

    const userData = window.UniFitStorage.getForUser(cleanEmail, this.STORAGE_KEYS.USER, null);

    const token = btoa(JSON.stringify({
      id: cred.id,
      email: cleanEmail,
      role: cred.role || "athlete",
      rememberMe: false,
      exp: Date.now() + 8 * 3600000,
      issuedAt: Date.now()
    }));
    window.UniFitStorage.setSessionToken(token, false);

    delete confirmations[cleanEmail];
    window.UniFitStorage.set(this.STORAGE_KEYS.CONFIRMATIONS, confirmations);

    return {
      success: true,
      token,
      user: userData,
      message: "E-mail confirmado com sucesso! Sua conta foi ativada."
    };
  }

  static requestPasswordReset(email) {
    if (!email || !window.UniFitValidators || !window.UniFitValidators.isValidEmail(email)) {
      throw new Error("Por favor, informe um endereço de e-mail válido.");
    }

    const cleanEmail = email.trim().toLowerCase();
    this.initDemoUserIfEmpty();
    const credentials = window.UniFitStorage.get(this.STORAGE_KEYS.CREDENTIALS, {});

    if (!credentials[cleanEmail]) {
      return {
        success: true,
        message: `Se houver uma conta cadastrada com ${cleanEmail}, as instruções de recuperação foram enviadas.`
      };
    }

    const resets = window.UniFitStorage.get(this.STORAGE_KEYS.RESET_TOKENS, {});
    const resetCode = Math.floor(100000 + Math.random() * 900000).toString();
    resets[cleanEmail] = {
      code: resetCode,
      exp: Date.now() + 15 * 60 * 1000,
      createdAt: Date.now()
    };
    window.UniFitStorage.set(this.STORAGE_KEYS.RESET_TOKENS, resets);

    return {
      success: true,
      code: resetCode,
      message: `[Simulação Local sem SMTP] Código de recuperação temporário: ${resetCode} (válido por 15 minutos).`
    };
  }

  static async resetPassword(email, code, newPassword) {
    if (!email || !code || !newPassword) {
      throw new Error("Preencha todos os campos obrigatórios.");
    }

    if (newPassword.length < 6) {
      throw new Error("A nova senha deve ter no mínimo 6 caracteres.");
    }

    const cleanEmail = email.trim().toLowerCase();
    const resets = window.UniFitStorage.get(this.STORAGE_KEYS.RESET_TOKENS, {});
    const record = resets[cleanEmail];

    if (!record || record.code !== String(code).trim()) {
      throw new Error("Código de recuperação inválido.");
    }

    if (record.exp < Date.now()) {
      throw new Error("Código de recuperação expirado. Solicite um novo.");
    }

    const credentials = window.UniFitStorage.get(this.STORAGE_KEYS.CREDENTIALS, {});
    if (!credentials[cleanEmail]) {
      throw new Error("Conta não encontrada.");
    }

    const salt = "salt_" + Math.random().toString(36).substring(2, 10);
    const newHash = await this.hashPassword(newPassword, salt);

    credentials[cleanEmail].salt = salt;
    credentials[cleanEmail].passwordHash = newHash;
    credentials[cleanEmail].updatedAt = new Date().toISOString();
    window.UniFitStorage.set(this.STORAGE_KEYS.CREDENTIALS, credentials);

    delete resets[cleanEmail];
    window.UniFitStorage.set(this.STORAGE_KEYS.RESET_TOKENS, resets);

    return {
      success: true,
      message: "Senha alterada com sucesso! Você já pode entrar com a nova senha."
    };
  }

  /**
   * Atualiza o perfil do usuário autenticado removendo campos privilegiados (role, plan, status).
   */
  static updateUserProfile(updatedData = {}) {
    const session = this.getSessionInfo();
    if (!session) return null;

    const current = this.getCurrentUser() || {};
    // Proteção contra escalação de privilégios pelo navegador
    const { role, plan, status, email, isDemoAccount, ...safeUpdates } = updatedData;
    const merged = { ...current, ...safeUpdates, email: session.email, role: session.role };

    window.UniFitStorage.setForUser(session.email, this.STORAGE_KEYS.USER, merged);

    // Sincroniza nome na tabela de credenciais para listagem administrativa
    const credentials = window.UniFitStorage.get(this.STORAGE_KEYS.CREDENTIALS, {});
    if (credentials[session.email] && safeUpdates.name) {
      credentials[session.email].name = safeUpdates.name;
      window.UniFitStorage.set(this.STORAGE_KEYS.CREDENTIALS, credentials);
    }

    if (window.UniFitAlgorithm) {
      const newPlan = UniFitAlgorithm.generateWorkoutPlan(merged);
      window.UniFitStorage.setForUser(session.email, this.STORAGE_KEYS.PLAN, newPlan);
    }

    return merged;
  }

  static deleteCurrentAccount() {
    const session = this.getSessionInfo();
    if (!session) return false;

    const cleanEmail = session.email;
    window.UniFitStorage.clearForUser(cleanEmail);

    const credentials = window.UniFitStorage.get(this.STORAGE_KEYS.CREDENTIALS, {});
    if (credentials[cleanEmail]) {
      delete credentials[cleanEmail];
      window.UniFitStorage.set(this.STORAGE_KEYS.CREDENTIALS, credentials);
    }

    window.UniFitStorage.clearSessionTokens();
    return true;
  }

  static logout() {
    if (window.UniFitStorage) {
      window.UniFitStorage.clearSessionTokens();
    }
    if (typeof window !== "undefined") {
      window.location.href = "index.html";
    }
  }
}

window.UniFitAuth = UniFitAuth;
