/* ==========================================================================
   UNIFIT AUTHENTICATION & USER PROFILE ENGINE v5.0
   Session persistence, JWT simulation, múltiplas lesões, divisão de treino,
   volume (baixo, médio, alto) e proteção de dados locais.
   ========================================================================== */

class UniFitAuth {
  static STORAGE_KEYS = {
    USER: "unifit_user",
    TOKEN: "unifit_token",
    PLAN: "unifit_workout_plan",
    HISTORY: "unifit_history",
    MEASUREMENTS: "unifit_measurements",
    GAMIFICATION: "unifit_gamification"
  };

  static initDemoUserIfEmpty() {
    if (!window.UniFitStorage.get(this.STORAGE_KEYS.USER)) {
      const demoUser = {
        name: "Carlos Eduardo",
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
        priorities: ["Peito", "Costas"],
        injuries: ["Nenhuma"],
        plan: "Pro Elite (Demonstração)",
        avatarUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80",
        joinedDate: "2026-01-15"
      };

      const demoToken = btoa(JSON.stringify({ id: "usr_991823", email: demoUser.email, exp: Date.now() + 86400000 }));

      window.UniFitStorage.set(this.STORAGE_KEYS.USER, demoUser);
      window.UniFitStorage.set(this.STORAGE_KEYS.TOKEN, demoToken);

      // Gerar plano de treino inicial
      const initialPlan = UniFitAlgorithm.generateWorkoutPlan(demoUser);
      window.UniFitStorage.set(this.STORAGE_KEYS.PLAN, initialPlan);

      // Histórico inicial real de demonstração
      const initialHistory = [
        {
          id: "hist_101",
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
            { id: "puxada_frente_polia", name: "Puxada Aberta na Polia", category: "Costas", setsCompleted: 4, weightUsed: 50, repsDone: 10 },
            { id: "desenvolvimento_halteres", name: "Desenvolvimento com Halteres", category: "Ombros", setsCompleted: 3, weightUsed: 18, repsDone: 10 }
          ]
        },
        {
          id: "hist_102",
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
      window.UniFitStorage.set(this.STORAGE_KEYS.HISTORY, initialHistory);

      // Medidas iniciais reais
      const initialMeasurements = [
        { date: "2026-08-01", weight: 79.0, arm: 37.0, chest: 100, waist: 84, hips: 98, legs: 58, calves: 37, bodyFat: 17.5 },
        { date: "2026-09-01", weight: 77.8, arm: 37.5, chest: 101, waist: 82, hips: 97, legs: 59, calves: 37.5, bodyFat: 16.2 },
        { date: "2026-10-01", weight: 76.5, arm: 38.2, chest: 102, waist: 80, hips: 96, legs: 60, calves: 38, bodyFat: 15.0 }
      ];
      window.UniFitStorage.set(this.STORAGE_KEYS.MEASUREMENTS, initialMeasurements);

      // Recordes pessoais iniciais
      const initialPRs = {
        "supino_reto_barra": { maxWeight: 40, bestSet: "40 kg × 10 reps", maxVolume: 400 },
        "leg_press_45": { maxWeight: 140, bestSet: "140 kg × 10 reps", maxVolume: 1400 },
        "puxada_frente_polia": { maxWeight: 50, bestSet: "50 kg × 10 reps", maxVolume: 500 }
      };
      window.UniFitStorage.set("unifit_personal_records", initialPRs);
    }
  }

  static getCurrentUser() {
    return window.UniFitStorage.get(this.STORAGE_KEYS.USER, null);
  }

  static isAuthenticated() {
    return !!window.UniFitStorage.get(this.STORAGE_KEYS.TOKEN, null);
  }

  static login(email, password) {
    if (!email || !password) {
      throw new Error("Por favor, preencha o e-mail e a senha.");
    }
    if (window.UniFitValidators && !window.UniFitValidators.isValidEmail(email)) {
      throw new Error("Por favor, informe um endereço de e-mail válido.");
    }
    const token = btoa(JSON.stringify({ email, time: Date.now() }));
    window.UniFitStorage.set(this.STORAGE_KEYS.TOKEN, token);
    return true;
  }

  static register(userData) {
    if (!userData.name) {
      userData.name = "Atleta UniFit";
    }
    if (!userData.email) {
      userData.email = "usuario@unifit.com";
    }
    if (!userData.injuries || userData.injuries.length === 0) {
      userData.injuries = ["Nenhuma"];
    }
    if (!userData.division) {
      userData.division = "upper_lower";
    }
    if (!userData.volume) {
      userData.volume = "medio";
    }
    if (!userData.plan) {
      userData.plan = "Pro Elite (Demonstração)";
    }

    window.UniFitStorage.set(this.STORAGE_KEYS.USER, userData);
    const token = btoa(JSON.stringify({ email: userData.email, time: Date.now() }));
    window.UniFitStorage.set(this.STORAGE_KEYS.TOKEN, token);

    // Gerar plano de treino com a nova divisão e volume escolhidos
    const newPlan = UniFitAlgorithm.generateWorkoutPlan(userData);
    window.UniFitStorage.set(this.STORAGE_KEYS.PLAN, newPlan);

    return newPlan;
  }

  static updateUserProfile(updatedData) {
    const current = this.getCurrentUser() || {};
    const merged = { ...current, ...updatedData };
    window.UniFitStorage.set(this.STORAGE_KEYS.USER, merged);

    // Regenerar plano caso divisão, volume ou dados físicos tenham sido modificados
    const newPlan = UniFitAlgorithm.generateWorkoutPlan(merged);
    window.UniFitStorage.set(this.STORAGE_KEYS.PLAN, newPlan);

    return merged;
  }

  static logout() {
    window.UniFitStorage.remove(this.STORAGE_KEYS.TOKEN);
    window.location.reload();
  }
}

window.UniFitAuth = UniFitAuth;
