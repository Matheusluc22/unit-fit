/* ==========================================================================
   UNIFIT CUSTOM WORKOUT BUILDER MODULE v5.0
   Gerenciador completo de fichas de treino personalizadas:
   Suporte a divisões oficiais, ajuste de volume (baixo, médio, alto),
   reordenação de exercícios, edição detalhada, substituição inteligente e persistência.
   ========================================================================== */

class UniFitWorkoutBuilder {
  static STORAGE_KEY = "unifit_custom_workouts";

  static getCustomWorkouts() {
    const list = window.UniFitStorage.get(this.STORAGE_KEY, null);
    if (list && Array.isArray(list) && list.length > 0) {
      return list;
    }

    // Treinos padrões iniciais caso não existam
    const defaultWorkouts = [
      {
        id: "custom_01",
        title: "Treino A — Upper (Peito, Costas e Ombros)",
        division: "upper_lower",
        volume: "medio",
        objective: "Hipertrofia",
        targetMuscles: ["Peito", "Costas", "Ombros", "Tríceps", "Bíceps"],
        exercises: [
          { id: "supino_reto_barra", name: "Supino Reto com Barra", category: "Peito", sets: 4, reps: "8-12", suggestedWeightKg: 40, restSeconds: 90, equipment: "Barra", movementType: "Composto" },
          { id: "puxada_frente_polia", name: "Puxada Aberta na Polia", category: "Costas", sets: 4, reps: "8-12", suggestedWeightKg: 50, restSeconds: 90, equipment: "Máquina", movementType: "Composto" },
          { id: "desenvolvimento_halteres", name: "Desenvolvimento com Halteres", category: "Ombros", sets: 3, reps: "10-12", suggestedWeightKg: 18, restSeconds: 60, equipment: "Halteres", movementType: "Composto" },
          { id: "triceps_corda_polia", name: "Tríceps Corda na Polia", category: "Tríceps", sets: 3, reps: "12-15", suggestedWeightKg: 25, restSeconds: 60, equipment: "Polia", movementType: "Isolado" },
          { id: "rosca_direta_barra_w", name: "Rosca Direta com Barra W", category: "Bíceps", sets: 3, reps: "10-12", suggestedWeightKg: 20, restSeconds: 60, equipment: "Barra", movementType: "Isolado" }
        ],
        createdAt: new Date().toISOString()
      },
      {
        id: "custom_02",
        title: "Treino B — Lower (Quadríceps, Glúteos e Posterior)",
        division: "upper_lower",
        volume: "medio",
        objective: "Hipertrofia",
        targetMuscles: ["Pernas", "Glúteos", "Posterior", "Panturrilha"],
        exercises: [
          { id: "leg_press_45", name: "Leg Press 45°", category: "Pernas", sets: 4, reps: "10-12", suggestedWeightKg: 140, restSeconds: 90, equipment: "Máquina", movementType: "Composto" },
          { id: "mesa_flexora", name: "Mesa Flexora", category: "Posterior", sets: 3, reps: "10-12", suggestedWeightKg: 35, restSeconds: 60, equipment: "Máquina", movementType: "Isolado" },
          { id: "elevacao_pelvica_barra", name: "Elevação Pélvica", category: "Glúteos", sets: 4, reps: "10-12", suggestedWeightKg: 60, restSeconds: 90, equipment: "Barra", movementType: "Composto" },
          { id: "gemeos_sentado", name: "Panturrilha Sentado", category: "Panturrilha", sets: 4, reps: "15", suggestedWeightKg: 40, restSeconds: 45, equipment: "Máquina", movementType: "Isolado" },
          { id: "prancha_isometrica", name: "Prancha Isométrica", category: "Abdômen", sets: 3, reps: "45s", suggestedWeightKg: 0, restSeconds: 45, equipment: "Peso Corporal", movementType: "Isométrico" }
        ],
        createdAt: new Date().toISOString()
      }
    ];

    window.UniFitStorage.set(this.STORAGE_KEY, defaultWorkouts);
    return defaultWorkouts;
  }

  static saveWorkout(workoutData) {
    const list = this.getCustomWorkouts();
    const existingIndex = list.findIndex(w => w.id === workoutData.id);

    if (existingIndex >= 0) {
      list[existingIndex] = { ...workoutData, updatedAt: new Date().toISOString() };
    } else {
      workoutData.id = workoutData.id || "custom_" + Date.now();
      workoutData.createdAt = new Date().toISOString();
      list.push(workoutData);
    }

    window.UniFitStorage.set(this.STORAGE_KEY, list);

    // Se solicitado ou se for o único, atualiza o plano ativo
    const userPlan = window.UniFitStorage.get("unifit_workout_plan", null);
    if (userPlan && userPlan.daysPlan && userPlan.daysPlan.length > 0) {
      const matchIndex = userPlan.daysPlan.findIndex(d => d.id === workoutData.id || d.title === workoutData.title);
      if (matchIndex >= 0) {
        userPlan.daysPlan[matchIndex] = {
          ...userPlan.daysPlan[matchIndex],
          title: workoutData.title,
          exercises: workoutData.exercises
        };
      } else {
        // Atualiza o primeiro dia para fácil execução imediata
        userPlan.daysPlan[0] = {
          dayName: workoutData.title,
          title: workoutData.title,
          exercises: workoutData.exercises
        };
      }
      window.UniFitStorage.set("unifit_workout_plan", userPlan);
    }

    return workoutData;
  }

  static duplicateWorkout(workoutId) {
    const list = this.getCustomWorkouts();
    const original = list.find(w => w.id === workoutId);
    if (!original) return null;

    const copy = JSON.parse(JSON.stringify(original));
    copy.id = "custom_" + Date.now();
    copy.title = `${original.title} (Cópia)`;
    copy.createdAt = new Date().toISOString();

    list.push(copy);
    window.UniFitStorage.set(this.STORAGE_KEY, list);
    return copy;
  }

  static deleteWorkout(workoutId) {
    let list = this.getCustomWorkouts();
    list = list.filter(w => w.id !== workoutId);
    window.UniFitStorage.set(this.STORAGE_KEY, list);
    return true;
  }

  static getWorkoutById(workoutId) {
    const list = this.getCustomWorkouts();
    return list.find(w => w.id === workoutId) || null;
  }

  // Gera uma sessão padrão a partir da divisão escolhida pelo usuário
  static createNewFromDivision(divisionKey, volumeKey = "medio", goal = "Hipertrofia") {
    const divConfig = UniFitAlgorithm.SUPPORTED_DIVISIONS[divisionKey] || UniFitAlgorithm.SUPPORTED_DIVISIONS.upper_lower;
    const volConfig = UniFitAlgorithm.SUPPORTED_VOLUMES[volumeKey] || UniFitAlgorithm.SUPPORTED_VOLUMES.medio;

    const days = divConfig.getDefaultDays();
    const allEx = window.EXERCISES_DATABASE || [];

    const workouts = days.map((day, idx) => {
      const selected = [];
      day.focus.forEach(cat => {
        const matching = allEx.filter(e => e.category === cat);
        if (matching.length > 0) {
          selected.push({
            ...matching[0],
            sets: volConfig.baseSets,
            reps: goal === "Força" ? "4-6" : goal === "Resistência" ? "12-15" : "8-12",
            suggestedWeightKg: 20,
            restSeconds: goal === "Força" ? 120 : 60
          });
        }
      });

      return {
        id: `custom_div_${Date.now()}_${idx}`,
        title: day.title,
        division: divisionKey,
        volume: volumeKey,
        objective: goal,
        targetMuscles: day.focus,
        exercises: selected,
        createdAt: new Date().toISOString()
      };
    });

    return workouts;
  }
}

window.UniFitWorkoutBuilder = UniFitWorkoutBuilder;
