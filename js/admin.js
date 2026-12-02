/* ==========================================================================
   UNIFIT ADMIN PANEL ENGINE v5.2 (RBAC AUTHORIZATION GUARD & REAL METRICS)
   - Validação de sessão e privilégio administrativo real
   - Métricas calculadas diretamente das contas e sessões registradas (sem números inventados)
   - Pesquisa, filtros e visualização detalhada de usuários
   - Ativação / Desativação real de credenciais
   - CRUD completo de exercícios com persistência em catálogo
   ========================================================================== */

class UniFitAdmin {
  static isAdminAuthorized() {
    if (!window.UniFitAuth || !window.UniFitAuth.isAuthenticated()) return false;
    const session = window.UniFitAuth.getSessionInfo();
    return !!(session && session.role === "admin");
  }

  static getRealUsers(searchQuery = "", statusFilter = "Todos", planFilter = "Todos") {
    if (!this.isAdminAuthorized() || !window.UniFitStorage) return [];

    const credentials = window.UniFitStorage.get(window.UniFitAuth.STORAGE_KEYS.CREDENTIALS, {});
    const q = (searchQuery || "").toLowerCase().trim();

    let list = Object.values(credentials).map(cred => {
      const profile = window.UniFitStorage.getForUser(cred.email, "unifit_user", {}) || {};
      const sub = window.UniFitStorage.getForUser(cred.email, "unifit_subscription", null);
      const history = window.UniFitStorage.getForUser(cred.email, "unifit_history", []) || [];
      const gamif = window.UniFitStorage.getForUser(cred.email, "unifit_gamification", { xp: 0 }) || { xp: 0 };
      const lvl = window.UniFitGamification ? window.UniFitGamification.calculateLevel(gamif.xp || 0).level : 1;

      const planId = (sub && sub.planId) || cred.plan || "free";
      const planName = (sub && sub.planName) || (planId === "pro_elite" ? "Pro Elite (Demo)" : planId === "personal" ? "Coach (Demo)" : "Gratuito");

      return {
        id: cred.id || cred.email,
        name: profile.name || cred.name || "Sem Nome",
        email: cred.email,
        role: cred.role || "athlete",
        planId,
        planName,
        status: cred.status || "Ativo",
        isDemoAccount: !!cred.isDemoAccount,
        createdAt: cred.createdAt || new Date().toISOString(),
        workoutsCount: history.length,
        xp: gamif.xp || 0,
        level: lvl,
        goal: profile.goal || "-",
        experience: profile.experience || "-",
        age: profile.age || "-",
        weight: profile.weight || "-",
        height: profile.height || "-",
        injuries: profile.injuries || ["Nenhuma"]
      };
    });

    if (q) {
      list = list.filter(u =>
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q)
      );
    }

    if (statusFilter !== "Todos") {
      list = list.filter(u => u.status === statusFilter);
    }

    if (planFilter !== "Todos") {
      list = list.filter(u => u.planId === planFilter);
    }

    return list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }

  static getAdminMetrics() {
    if (!this.isAdminAuthorized()) return null;

    const allUsers = this.getRealUsers();
    const activeUsers = allUsers.filter(u => u.status === "Ativo").length;
    const inactiveUsers = allUsers.length - activeUsers;

    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    const newRegistrations7d = allUsers.filter(u => new Date(u.createdAt) >= sevenDaysAgo).length;

    const totalWorkoutsCompleted = allUsers.reduce((acc, u) => acc + (u.workoutsCount || 0), 0);
    const activePaidOrDemoPlans = allUsers.filter(u => u.planId !== "free").length;

    return {
      totalUsers: allUsers.length,
      activeUsers,
      inactiveUsers,
      newRegistrations7d,
      totalWorkoutsCompleted,
      activePaidOrDemoPlans,
      revenueText: "R$ 0,00 (Modo Local / Sandbox)"
    };
  }

  static toggleUserStatus(userEmail) {
    if (!this.isAdminAuthorized()) return false;

    const cleanEmail = String(userEmail || "").trim().toLowerCase();
    const currentUser = window.UniFitAuth.getCurrentUser();
    if (currentUser && currentUser.email === cleanEmail) {
      if (window.showUniFitToast) {
        window.showUniFitToast("Você não pode desativar sua própria conta administrativa ativa.", "yellow");
      }
      return false;
    }

    const credentials = window.UniFitStorage.get(window.UniFitAuth.STORAGE_KEYS.CREDENTIALS, {});
    if (credentials[cleanEmail]) {
      credentials[cleanEmail].status = credentials[cleanEmail].status === "Ativo" ? "Inativo" : "Ativo";
      window.UniFitStorage.set(window.UniFitAuth.STORAGE_KEYS.CREDENTIALS, credentials);
      return true;
    }
    return false;
  }

  static getUserByEmail(userEmail) {
    const users = this.getRealUsers();
    return users.find(u => u.email === userEmail) || null;
  }

  static saveExerciseAdmin(exerciseData) {
    if (!this.isAdminAuthorized()) {
      if (window.showUniFitToast) window.showUniFitToast("Acesso Negado: Permissão de Administrador necessária.", "red");
      return false;
    }

    if (!exerciseData || !exerciseData.name || !exerciseData.category) {
      if (window.showUniFitToast) window.showUniFitToast("Informe nome e categoria do exercício.", "red");
      return false;
    }

    const database = (window.UniFitExerciseService ? window.UniFitExerciseService.getAll() : window.EXERCISES_DATABASE) || [];
    const exId = exerciseData.id && exerciseData.id.trim()
      ? exerciseData.id.trim()
      : exerciseData.name.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "_") + "_" + Date.now().toString().slice(-4);

    const normalized = {
      id: exId,
      name: exerciseData.name.trim(),
      category: exerciseData.category,
      secondaryMuscles: Array.isArray(exerciseData.secondaryMuscles) ? exerciseData.secondaryMuscles : (exerciseData.secondaryMuscles ? String(exerciseData.secondaryMuscles).split(",").map(s => s.trim()).filter(Boolean) : []),
      equipment: exerciseData.equipment || "Barra",
      level: exerciseData.level || "Intermediário",
      movementType: exerciseData.movementType || "Composto",
      recommendedSets: parseInt(exerciseData.recommendedSets) || 3,
      recommendedReps: exerciseData.recommendedReps || "8-12",
      recommendedRestSeconds: parseInt(exerciseData.recommendedRestSeconds) || 60,
      notes: exerciseData.notes || "Exercício cadastrado no catálogo administrativo.",
      breathing: exerciseData.breathing || "Inspirar na fase excêntrica e expirar na concêntrica.",
      instructions: Array.isArray(exerciseData.instructions) && exerciseData.instructions.length > 0
        ? exerciseData.instructions
        : (exerciseData.instructionsText ? String(exerciseData.instructionsText).split("\n").map(s => s.trim()).filter(Boolean) : ["Execute com postura neutra e amplitude controlada."]),
      commonMistakes: Array.isArray(exerciseData.commonMistakes) ? exerciseData.commonMistakes : ["Usar carga excessiva comprometendo a técnica."],
      svgIllustration: exerciseData.svgIllustration || `<svg viewBox="0 0 200 130" class="exercise-svg-illustration" xmlns="http://www.w3.org/2000/svg"><rect width="200" height="130" rx="12" fill="#0F172A"/><circle cx="100" cy="45" r="12" fill="#4ADE80"/><path d="M 60 80 L 140 80" stroke="#22C55E" stroke-width="8" stroke-linecap="round"/></svg>`
    };

    const index = database.findIndex(e => e.id === exId);
    if (index >= 0) {
      database[index] = { ...database[index], ...normalized };
    } else {
      database.push(normalized);
    }

    if (window.UniFitExerciseService) {
      window.UniFitExerciseService.persistCatalog(database);
    } else {
      window.EXERCISES_DATABASE = database;
    }

    if (window.showUniFitToast) window.showUniFitToast("Exercício salvo com sucesso no catálogo!", "green");
    return database;
  }

  static deleteExerciseAdmin(exerciseId) {
    if (!this.isAdminAuthorized()) {
      if (window.showUniFitToast) window.showUniFitToast("Acesso Negado: Permissão de Administrador necessária.", "red");
      return false;
    }

    const database = (window.UniFitExerciseService ? window.UniFitExerciseService.getAll() : window.EXERCISES_DATABASE) || [];
    const filtered = database.filter(e => e.id !== exerciseId);

    if (window.UniFitExerciseService) {
      window.UniFitExerciseService.persistCatalog(filtered);
    } else {
      window.EXERCISES_DATABASE = filtered;
    }

    if (window.showUniFitToast) window.showUniFitToast("Exercício removido do catálogo.", "green");
    return filtered;
  }
}

window.UniFitAdmin = UniFitAdmin;
