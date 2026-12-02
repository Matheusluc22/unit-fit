/* ==========================================================================
   UNIFIT CUSTOM WORKOUT BUILDER MODULE v5.2
   Gerenciador isolado por usuário de fichas de treino personalizadas:
   - Divisões oficiais, volume (baixo, médio, alto), objetivo e nível
   - Criação, edição, duplicação, exclusão e reordenação
   - Preservação correta quando usuário exclui todos os treinos
   - Sincronização com permissões do plano
   ========================================================================== */

class UniFitWorkoutBuilder {
  static STORAGE_KEY = "unifit_custom_workouts";

  static getCustomWorkouts() {
    if (!window.UniFitStorage) return [];
    const saved = window.UniFitStorage.get(this.STORAGE_KEY, null);
    if (saved !== null && Array.isArray(saved)) {
      return saved;
    }

    // Na primeira abertura do montador desta conta, inicializa com as sessões do plano gerado do usuário
    const userPlan = window.UniFitStorage.get("unifit_workout_plan", null);
    if (userPlan && Array.isArray(userPlan.daysPlan) && userPlan.daysPlan.length > 0) {
      const initialList = userPlan.daysPlan.map((day, idx) => ({
        id: day.id || `plan_custom_${Date.now()}_${idx}`,
        title: day.title || day.dayName || `Treino ${idx + 1}`,
        division: userPlan.divisionId || "upper_lower",
        volume: userPlan.volumeId || "medio",
        objective: userPlan.goal || "Hipertrofia",
        level: userPlan.experience || "Intermediário",
        targetMuscles: day.focusMuscles || [],
        exercises: JSON.parse(JSON.stringify(day.exercises || [])),
        createdAt: new Date().toISOString()
      }));
      window.UniFitStorage.set(this.STORAGE_KEY, initialList);
      return initialList;
    }

    return [];
  }

  static getGoalParameters(goal) {
    if (goal === "Força") return { reps: "4 - 6", restSeconds: 120 };
    if (goal === "Resistência") return { reps: "12 - 18", restSeconds: 45 };
    if (goal === "Condicionamento" || goal === "Emagrecimento" || goal === "Definição") {
      return { reps: "10 - 15", restSeconds: 60 };
    }
    return { reps: "8 - 12", restSeconds: 90 };
  }

  static saveWorkout(workoutData) {
    const list = this.getCustomWorkouts();
    const existingIndex = list.findIndex(w => w.id === workoutData.id);
    const isEditing = existingIndex >= 0;

    if (!isEditing && window.UniFitSubscription && typeof window.UniFitSubscription.hasFeatureAccess === "function") {
      const subscription = window.UniFitSubscription.getCurrentSubscription();
      const isFreePlan = !subscription || subscription.planId === "free" || subscription.status !== "active";
      if (isFreePlan && list.length >= 1) {
        const err = new Error("O plano Gratuito permite até 1 ficha personalizada salva. Ative o modo Demonstração Pro Elite para criar fichas ilimitadas.");
        err.requiresUpgrade = true;
        throw err;
      }
    }

    if (isEditing) {
      list[existingIndex] = { ...workoutData, updatedAt: new Date().toISOString() };
    } else {
      workoutData.id = workoutData.id || "custom_" + Date.now();
      workoutData.createdAt = new Date().toISOString();
      list.push(workoutData);
    }

    window.UniFitStorage.set(this.STORAGE_KEY, list);

    // Sincroniza se corresponder a uma sessão existente no plano ativo
    const userPlan = window.UniFitStorage.get("unifit_workout_plan", null);
    if (userPlan && Array.isArray(userPlan.daysPlan) && userPlan.daysPlan.length > 0) {
      const matchIndex = userPlan.daysPlan.findIndex(d => d.id === workoutData.id || d.title === workoutData.title);
      if (matchIndex >= 0) {
        userPlan.daysPlan[matchIndex] = {
          ...userPlan.daysPlan[matchIndex],
          id: workoutData.id,
          title: workoutData.title,
          exercises: JSON.parse(JSON.stringify(workoutData.exercises)),
          estimatedMinutes: window.UniFitAlgorithm
            ? window.UniFitAlgorithm.estimateWorkoutDuration(workoutData.exercises)
            : 45
        };
        window.UniFitStorage.set("unifit_workout_plan", userPlan);
      }
    }

    return workoutData;
  }

  static duplicateWorkout(workoutId) {
    const list = this.getCustomWorkouts();
    const original = list.find(w => w.id === workoutId);
    if (!original) return null;

    if (window.UniFitSubscription) {
      const sub = window.UniFitSubscription.getCurrentSubscription();
      if ((!sub || sub.planId === "free" || sub.status !== "active") && list.length >= 1) {
        const err = new Error("Plano Gratuito limitado a 1 ficha salva. Ative o Pro Elite (Demo) para duplicar treinos.");
        err.requiresUpgrade = true;
        throw err;
      }
    }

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

  static setAsTodayWorkout(workoutId) {
    const w = this.getWorkoutById(workoutId);
    if (!w) return false;
    let userPlan = window.UniFitStorage.get("unifit_workout_plan", null);
    if (!userPlan) {
      userPlan = {
        planId: "plan_" + Date.now(),
        splitName: w.division || "Personalizada",
        volumeName: w.volume || "medio",
        daysPlan: []
      };
    }
    const existingIdx = (userPlan.daysPlan || []).findIndex(d => d.id === w.id || d.title === w.title);
    const formattedDay = {
      id: w.id,
      dayIndex: 1,
      dayName: "Treino Selecionado",
      title: w.title,
      estimatedMinutes: window.UniFitAlgorithm ? window.UniFitAlgorithm.estimateWorkoutDuration(w.exercises) : 45,
      exercises: JSON.parse(JSON.stringify(w.exercises))
    };
    if (existingIdx >= 0) {
      userPlan.daysPlan.splice(existingIdx, 1);
    }
    userPlan.daysPlan.unshift(formattedDay);
    window.UniFitStorage.set("unifit_workout_plan", userPlan);
    return true;
  }

  static createNewFromDivision(divisionKey, volumeKey = "medio", goal = "Hipertrofia") {
    const divConfig = UniFitAlgorithm.SUPPORTED_DIVISIONS[divisionKey] || UniFitAlgorithm.SUPPORTED_DIVISIONS.upper_lower;
    const volConfig = UniFitAlgorithm.SUPPORTED_VOLUMES[volumeKey] || UniFitAlgorithm.SUPPORTED_VOLUMES.medio;
    const goalParams = this.getGoalParameters(goal);

    const days = divConfig.getDefaultDays();
    const allEx = (window.UniFitExerciseService ? window.UniFitExerciseService.getAll() : window.EXERCISES_DATABASE) || [];

    return days.map((day, idx) => {
      const selected = [];
      day.focus.forEach(cat => {
        const matching = allEx.filter(e => e.category === cat);
        if (matching.length > 0) {
          selected.push({
            ...matching[0],
            sets: volConfig.baseSets,
            reps: goalParams.reps,
            suggestedWeightKg: matching[0].equipment === "Peso Corporal" ? 0 : 20,
            restSeconds: goalParams.restSeconds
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
  }
}

window.UniFitWorkoutBuilder = UniFitWorkoutBuilder;
