/* ==========================================================================
   UNIFIT ACTIVE WORKOUT SESSION PLAYER, PRs & PROGRESSION v5.0
   Player interativo de treino ao vivo com cronômetro de descanso, pausa/retomada,
   persistência contra recarregamento de página, histórico de desempenho,
   substituição inteligente com justificativas e resumo comparativo pós-treino.
   ========================================================================== */

class WorkoutSessionManager {
  static SESSION_STORAGE_KEY = "unifit_active_session_state";

  constructor() {
    this.activeWorkout = null;
    this.currentExerciseIndex = 0;
    this.workoutStartTime = null;
    this.isPaused = false;
    this.pausedAccumulatedMs = 0;
    this.lastPauseTimestamp = null;
    this.timerInterval = null;
    this.timerSecondsRemaining = 0;
    this.timerTotalSeconds = 60;
    this.sessionPRs = [];
    this.substitutionsLog = [];
  }

  // INICIA UM NOVO TREINO OU RESTAURA SESSÃO SALVA
  startWorkout(dayPlan, isRestoration = false) {
    if (isRestoration) {
      // Estado já carregado via restoreActiveSessionIfAny
      return this.activeWorkout;
    }

    this.activeWorkout = JSON.parse(JSON.stringify(dayPlan));
    this.currentExerciseIndex = 0;
    this.workoutStartTime = Date.now();
    this.isPaused = false;
    this.pausedAccumulatedMs = 0;
    this.lastPauseTimestamp = null;
    this.sessionPRs = [];
    this.substitutionsLog = [];

    // Inicializa a estrutura de séries registradas para cada exercício
    this.activeWorkout.exercises.forEach((ex) => {
      ex.loggedSets = [];
      const numSets = ex.sets || 3;
      for (let i = 1; i <= numSets; i++) {
        let defaultReps = 10;
        if (typeof ex.reps === "string" && ex.reps.includes("-")) {
          defaultReps = parseInt(ex.reps.split("-")[0].trim()) || 10;
        } else if (parseInt(ex.reps)) {
          defaultReps = parseInt(ex.reps);
        }

        ex.loggedSets.push({
          setNumber: i,
          targetReps: ex.reps || "8-12",
          weightKg: ex.suggestedWeightKg || 20,
          repsDone: defaultReps,
          completed: false
        });
      }
    });

    this.saveSessionStateToDisk();
    return this.activeWorkout;
  }

  // PERSISTÊNCIA: SALVA O ESTADO EM DISCO PARA EVITAR PERDA DE DADOS NO F5
  saveSessionStateToDisk() {
    if (!this.activeWorkout) return;
    const state = {
      activeWorkout: this.activeWorkout,
      currentExerciseIndex: this.currentExerciseIndex,
      workoutStartTime: this.workoutStartTime,
      isPaused: this.isPaused,
      pausedAccumulatedMs: this.pausedAccumulatedMs,
      lastPauseTimestamp: this.lastPauseTimestamp,
      sessionPRs: this.sessionPRs,
      substitutionsLog: this.substitutionsLog,
      savedAt: Date.now()
    };
    window.UniFitStorage.set(WorkoutSessionManager.SESSION_STORAGE_KEY, state);
  }

  // RESTAURA SESSÃO ATIVA SALVA
  restoreActiveSession() {
    try {
      const state = window.UniFitStorage.get(WorkoutSessionManager.SESSION_STORAGE_KEY, null);
      if (!state) return null;
      // Válido se tiver menos de 8 horas
      if (Date.now() - state.savedAt > 8 * 3600 * 1000) {
        this.clearSessionStateFromDisk();
        return null;
      }

      this.activeWorkout = state.activeWorkout;
      this.currentExerciseIndex = state.currentExerciseIndex || 0;
      this.workoutStartTime = state.workoutStartTime || Date.now();
      this.isPaused = state.isPaused || false;
      this.pausedAccumulatedMs = state.pausedAccumulatedMs || 0;
      this.lastPauseTimestamp = state.lastPauseTimestamp || null;
      this.sessionPRs = state.sessionPRs || [];
      this.substitutionsLog = state.substitutionsLog || [];

      return this.activeWorkout;
    } catch (e) {
      console.error("Erro ao restaurar sessão ativa:", e);
      return null;
    }
  }

  hasActiveSessionSaved() {
    return !!window.UniFitStorage.get(WorkoutSessionManager.SESSION_STORAGE_KEY, null);
  }

  clearSessionStateFromDisk() {
    window.UniFitStorage.remove(WorkoutSessionManager.SESSION_STORAGE_KEY);
  }

  // PAUSA E RETOMADA
  togglePause() {
    if (!this.workoutStartTime) return false;

    if (this.isPaused) {
      // Retomando
      if (this.lastPauseTimestamp) {
        this.pausedAccumulatedMs += (Date.now() - this.lastPauseTimestamp);
        this.lastPauseTimestamp = null;
      }
      this.isPaused = false;
      this.saveSessionStateToDisk();
      return false; // Agora não está pausado
    } else {
      // Pausando
      this.isPaused = true;
      this.lastPauseTimestamp = Date.now();
      this.stopRestTimer();
      this.saveSessionStateToDisk();
      return true; // Agora está pausado
    }
  }

  getElapsedTimeFormatted() {
    if (!this.workoutStartTime) return "00:00";
    let effectiveElapsedMs = Date.now() - this.workoutStartTime - this.pausedAccumulatedMs;
    if (this.isPaused && this.lastPauseTimestamp) {
      effectiveElapsedMs -= (Date.now() - this.lastPauseTimestamp);
    }
    effectiveElapsedMs = Math.max(0, effectiveElapsedMs);

    const totalSecs = Math.floor(effectiveElapsedMs / 1000);
    const mins = Math.floor(totalSecs / 60);
    const secs = totalSecs % 60;
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  }

  getCurrentExercise() {
    if (!this.activeWorkout || !this.activeWorkout.exercises) return null;
    return this.activeWorkout.exercises[this.currentExerciseIndex];
  }

  getNextExercise() {
    if (!this.activeWorkout || !this.activeWorkout.exercises) return null;
    if (this.currentExerciseIndex + 1 < this.activeWorkout.exercises.length) {
      return this.activeWorkout.exercises[this.currentExerciseIndex + 1];
    }
    return null;
  }

  // HISTÓRICO DE DESEMPENHO NO EXERCÍCIO
  getPreviousPerformanceForExercise(exerciseId) {
    if (!exerciseId) return null;
    const history = window.UniFitStorage ? window.UniFitStorage.get("unifit_history", []) : [];
    
    // Procura na ordem mais recente para a mais antiga
    for (const h of history) {
      if (h.details && Array.isArray(h.details)) {
        const found = h.details.find(d => (d.id === exerciseId) || (d.name && d.name.toLowerCase() === exerciseId.toLowerCase()));
        if (found && found.setsCompleted > 0) {
          return {
            date: h.date,
            weightUsed: found.weightUsed,
            setsCompleted: found.setsCompleted,
            repsDone: found.repsDone || 10
          };
        }
      }
    }

    // Fallback: verificar se há recorde pessoal (PR) salvo
    const prs = window.UniFitStorage ? window.UniFitStorage.get("unifit_personal_records", {}) : {};
    if (prs[exerciseId]) {
      return {
        date: "Melhor histórico",
        weightUsed: prs[exerciseId].maxWeight,
        setsCompleted: 1,
        repsDone: prs[exerciseId].bestSet ? prs[exerciseId].bestSet.split("×")[1] : 10
      };
    }

    return null;
  }

  // SUBSTITUIÇÃO DINÂMICA DE EXERCÍCIO COM REGISTRO DE MOTIVO
  swapExercise(exerciseIndex, newExercise, reason = "") {
    if (!this.activeWorkout || !this.activeWorkout.exercises[exerciseIndex]) return false;

    const oldEx = this.activeWorkout.exercises[exerciseIndex];
    const numSets = oldEx.loggedSets ? oldEx.loggedSets.length : (oldEx.sets || 3);

    const updatedExercise = {
      ...newExercise,
      sets: numSets,
      reps: oldEx.reps || "8-12",
      restSeconds: newExercise.restSeconds || oldEx.restSeconds || 60,
      suggestedWeightKg: newExercise.suggestedWeightKg || oldEx.suggestedWeightKg || 20,
      completed: false,
      loggedSets: []
    };

    for (let i = 1; i <= numSets; i++) {
      let defaultReps = 10;
      if (typeof updatedExercise.reps === "string" && updatedExercise.reps.includes("-")) {
        defaultReps = parseInt(updatedExercise.reps.split("-")[0].trim()) || 10;
      }
      updatedExercise.loggedSets.push({
        setNumber: i,
        targetReps: updatedExercise.reps,
        weightKg: updatedExercise.suggestedWeightKg,
        repsDone: defaultReps,
        completed: false
      });
    }

    this.substitutionsLog.push({
      originalName: oldEx.name,
      newName: newExercise.name,
      reason: reason || newExercise.justification || "Ajuste por preferência/conforto",
      timestamp: new Date().toLocaleTimeString("pt-BR")
    });

    this.activeWorkout.exercises[exerciseIndex] = updatedExercise;
    this.saveSessionStateToDisk();
    return true;
  }

  // REGISTRO DE SÉRIE E DETECÇÃO DE PR (RECORDES PESSOAIS)
  toggleSetCompletion(exerciseIndex, setIndex, weightKg, repsDone) {
    const ex = this.activeWorkout.exercises[exerciseIndex];
    if (!ex || !ex.loggedSets[setIndex]) return false;

    const targetSet = ex.loggedSets[setIndex];
    targetSet.completed = !targetSet.completed;
    targetSet.weightKg = parseFloat(weightKg) || targetSet.weightKg;
    targetSet.repsDone = parseInt(repsDone) || targetSet.repsDone;

    // Atualiza status de conclusão do exercício
    ex.completed = ex.loggedSets.every(s => s.completed);

    // Se a série foi concluída, verificar Recorde Pessoal (PR) e sobrecarga progressiva
    if (targetSet.completed) {
      this.checkAndRecordPRs(ex.id, ex.name, targetSet.weightKg, targetSet.repsDone);
      this.checkProgressiveOverload(ex);
      this.startRestTimer(ex.restSeconds || 60);
    }

    this.saveSessionStateToDisk();
    return targetSet.completed;
  }

  // RASTREADOR E COMEMORAÇÃO VISUAL DE RECORDES PESSOAIS (PRs)
  checkAndRecordPRs(exerciseId, exerciseName, weightKg, repsDone) {
    if (!exerciseId || !weightKg || !repsDone) return;

    const prKey = "unifit_personal_records";
    const rawPRs = window.UniFitStorage ? window.UniFitStorage.get(prKey, {}) : {};
    const existingPR = rawPRs[exerciseId] || { maxWeight: 0, bestSet: "", maxVolume: 0 };

    let isNewRecord = false;
    let recordMessage = "";

    if (weightKg > existingPR.maxWeight) {
      const prevWeight = existingPR.maxWeight;
      existingPR.maxWeight = weightKg;
      existingPR.bestSet = `${weightKg} kg × ${repsDone} reps`;
      isNewRecord = true;
      recordMessage = `🏆 NOVO RECORDE DE CARGA! ${exerciseName}: ${weightKg} kg (+${weightKg - prevWeight} kg)`;
      
      this.sessionPRs.push({
        exerciseName,
        type: "Carga Máxima",
        value: `${weightKg} kg`,
        previous: prevWeight > 0 ? `${prevWeight} kg` : "Primeiro registro"
      });
    }

    const currentVolume = weightKg * repsDone;
    if (currentVolume > (existingPR.maxVolume || 0)) {
      existingPR.maxVolume = currentVolume;
    }

    if (isNewRecord) {
      rawPRs[exerciseId] = existingPR;
      if (window.UniFitStorage) window.UniFitStorage.set(prKey, rawPRs);

      if (window.showUniFitToast) {
        window.showUniFitToast(recordMessage, "green");
      }
    }
  }

  // SUGESTÃO RESPONSÁVEL DE SOBRECARGA PROGRESSIVA
  checkProgressiveOverload(exercise) {
    if (!exercise || !exercise.loggedSets) return;
    const allMaxReps = exercise.loggedSets.every(s => s.completed && s.repsDone >= 12);

    if (allMaxReps && window.showUniFitToast) {
      const currentWeight = exercise.loggedSets[0]?.weightKg || 20;
      const suggestedWeight = Math.round(currentWeight * 1.05 + 1); // +5% de incremento
      window.showUniFitToast(`💡 Sugestão de Sobrecarga: Como você completou todas as 12 reps, tente ${suggestedWeight} kg na próxima sessão!`, "green");
    }
  }

  addTenSecondsToRestTimer(onTickCallback) {
    this.timerSecondsRemaining += 10;
    this.timerTotalSeconds += 10;
    if (onTickCallback) {
      onTickCallback(this.timerSecondsRemaining, this.timerTotalSeconds);
    }
  }

  startRestTimer(seconds, onTickCallback, onCompleteCallback) {
    this.stopRestTimer();
    this.timerTotalSeconds = seconds;
    this.timerSecondsRemaining = seconds;

    if (onTickCallback) onTickCallback(this.timerSecondsRemaining, this.timerTotalSeconds);

    this.timerInterval = setInterval(() => {
      if (this.isPaused) return; // Não decrementa enquanto treino estiver pausado

      this.timerSecondsRemaining--;

      if (onTickCallback) {
        onTickCallback(this.timerSecondsRemaining, this.timerTotalSeconds);
      }

      if (this.timerSecondsRemaining <= 0) {
        this.stopRestTimer();
        this.playTimerChimeSound();
        if (onCompleteCallback) onCompleteCallback();
      }
    }, 1000);
  }

  stopRestTimer() {
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
      this.timerInterval = null;
    }
  }

  playTimerChimeSound() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(587.33, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.3);

      gain.gain.setValueAtTime(0.3, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.5);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 0.5);
    } catch (e) {
      console.warn("AudioContext não suportado ou bloqueado:", e);
    }
  }

  calculateTotalProgress() {
    if (!this.activeWorkout || !this.activeWorkout.exercises) return 0;
    let totalSets = 0;
    let completedSets = 0;

    this.activeWorkout.exercises.forEach(ex => {
      ex.loggedSets.forEach(s => {
        totalSets++;
        if (s.completed) completedSets++;
      });
    });

    return totalSets > 0 ? Math.round((completedSets / totalSets) * 100) : 0;
  }

  // FINALIZAÇÃO DE TREINO COM RESUMO COMPLETO E COMPARAÇÃO
  finishWorkoutSession(feedbackData = {}) {
    if (!this.workoutStartTime || !this.activeWorkout) return null;

    let effectiveElapsedMs = Date.now() - this.workoutStartTime - this.pausedAccumulatedMs;
    if (this.isPaused && this.lastPauseTimestamp) {
      effectiveElapsedMs -= (Date.now() - this.lastPauseTimestamp);
    }
    const durationMinutes = Math.max(1, Math.round(effectiveElapsedMs / 60000));

    let totalTonnageKg = 0;
    let completedSetsCount = 0;
    let totalSetsPlanned = 0;

    this.activeWorkout.exercises.forEach(ex => {
      if (ex.loggedSets) {
        totalSetsPlanned += ex.loggedSets.length;
        ex.loggedSets.forEach(s => {
          if (s.completed) {
            totalTonnageKg += (s.weightKg * s.repsDone);
            completedSetsCount++;
          }
        });
      }
    });

    // Se nenhuma série foi concluída, conceder um XP base mínimo por início
    const xpEarned = completedSetsCount > 0 ? 120 + (completedSetsCount * 15) : 50;

    // Recupera histórico anterior para comparação
    const historyList = window.UniFitStorage ? window.UniFitStorage.get("unifit_history", []) : [];
    const previousWorkout = historyList.length > 0 ? historyList[0] : null;

    let comparison = {
      tonnageDiff: 0,
      tonnageText: "Primeiro treino registrado!",
      durationDiff: 0,
      durationText: "Primeira sessão registrada!"
    };

    if (previousWorkout && previousWorkout.totalTonnageKg) {
      const diffKg = totalTonnageKg - previousWorkout.totalTonnageKg;
      const pct = previousWorkout.totalTonnageKg > 0 ? Math.round((diffKg / previousWorkout.totalTonnageKg) * 100) : 0;
      if (diffKg >= 0) {
        comparison.tonnageText = `📈 +${diffKg.toLocaleString("pt-BR")} kg (+${pct}%) em relação ao treino anterior`;
      } else {
        comparison.tonnageText = `📉 ${diffKg.toLocaleString("pt-BR")} kg em relação ao treino anterior`;
      }
      comparison.tonnageDiff = diffKg;

      const durDiff = durationMinutes - previousWorkout.durationMinutes;
      comparison.durationDiff = durDiff;
      comparison.durationText = durDiff <= 0 
        ? `⚡ Mais eficiente: ${Math.abs(durDiff)} min a menos que o anterior`
        : `⏱️ Treino ${durDiff} min mais longo que o anterior`;
    }

    const newHistoryId = "hist_" + Date.now();

    // Prevenção estrita de registros duplicados
    const isAlreadySaved = historyList.some(h => h.id === newHistoryId || (h.date === new Date().toISOString().split("T")[0] && h.workoutTitle === (this.activeWorkout.title || this.activeWorkout.dayName) && Math.abs(h.totalTonnageKg - totalTonnageKg) < 1));
    if (isAlreadySaved) {
      this.clearSessionStateFromDisk();
      return historyList[0];
    }

    const historyEntry = {
      id: newHistoryId,
      date: new Date().toISOString().split("T")[0],
      completedAt: new Date().toISOString(),
      workoutTitle: this.activeWorkout.title || this.activeWorkout.dayName,
      durationMinutes,
      totalSetsPlanned,
      completedSetsCount,
      exercisesCompleted: this.activeWorkout.exercises.filter(ex => ex.completed).length,
      totalExercisesCount: this.activeWorkout.exercises.length,
      totalTonnageKg,
      xpEarned,
      newPRs: [...this.sessionPRs],
      substitutions: [...this.substitutionsLog],
      comparison,
      feedback: {
        rating: feedbackData.rating || "Normal",
        perceivedExertion: feedbackData.perceivedExertion || 7,
        notes: feedbackData.notes || ""
      },
      details: this.activeWorkout.exercises.map(ex => ({
        id: ex.id,
        name: ex.name,
        category: ex.category,
        setsCompleted: ex.loggedSets ? ex.loggedSets.filter(s => s.completed).length : 0,
        totalSets: ex.loggedSets ? ex.loggedSets.length : 0,
        weightUsed: ex.loggedSets && ex.loggedSets[0] ? ex.loggedSets[0].weightKg : 0,
        repsDone: ex.loggedSets && ex.loggedSets[0] ? ex.loggedSets[0].repsDone : 10
      }))
    };

    // Salva no histórico via UniFitStorage
    historyList.unshift(historyEntry);
    if (window.UniFitStorage) window.UniFitStorage.set("unifit_history", historyList);

    // Concede XP no motor de gamificação
    if (window.UniFitGamification) {
      window.UniFitGamification.addXP(xpEarned);
    }

    // Limpa a persistência da sessão ativa
    this.clearSessionStateFromDisk();

    return historyEntry;
  }
}

const workoutSessionInstance = new WorkoutSessionManager();
window.workoutSessionInstance = workoutSessionInstance;
window.WorkoutSessionManager = WorkoutSessionManager;
