/* ==========================================================================
   UNIFIT ACTIVE WORKOUT SESSION PLAYER, PRs & PROGRESSION v5.2
   Player interativo ao vivo com:
   - Registro individual de séries, cargas e repetições
   - Pausa e retomada com congelamento de cronômetro
   - Persistência contínua e restauração de sessões interrompidas
   - Prevenção estrita de registros duplicados e XP duplicado
   - Substituição inteligente com registro no histórico
   - Detecção de Recordes Pessoais (PRs) + Histórico de PRs
   ========================================================================== */

class WorkoutSessionManager {
  static SESSION_STORAGE_KEY = "unifit_active_session_state";

  constructor() {
    this.sessionId = null;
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

  static detectDefaultLoadMode(exercise) {
    if (!exercise) return "total";
    const equip = (exercise.equipment || "").toLowerCase();
    const name = (exercise.name || "").toLowerCase();
    if (equip.includes("halter") || name.includes("halter")) return "per_dumbbell";
    if (equip === "peso corporal" || equip.includes("peso corporal")) return "bodyweight";
    return "total";
  }

  static getLoadModeLabel(loadMode = "total") {
    if (loadMode === "per_dumbbell") return "kg por halter";
    if (loadMode === "bodyweight") return "kg (+peso corporal)";
    return "kg total";
  }

  static computeExerciseTonnage(setsList = [], loadMode = "total") {
    const mult = loadMode === "per_dumbbell" ? 2 : 1;
    let tonnage = 0;
    (setsList || []).forEach(s => {
      if (s.completed) {
        tonnage += ((parseFloat(s.weightKg) || 0) * mult * (parseInt(s.repsDone) || 0));
      }
    });
    return Math.round(tonnage * 10) / 10;
  }

  _normalizeExerciseForSession(ex) {
    if (!ex) return ex;
    const catalogEx = (window.UniFitExerciseService && ex.id) ? window.UniFitExerciseService.getById(ex.id) : null;
    const merged = catalogEx ? { ...catalogEx, ...ex, svgIllustration: ex.svgIllustration || catalogEx.svgIllustration, instructions: (ex.instructions && ex.instructions.length > 0) ? ex.instructions : catalogEx.instructions } : ex;

    const prevPerf = this.getPreviousPerformanceForExercise(merged.id);
    merged.loadMode = merged.loadMode || (prevPerf && prevPerf.loadMode) || WorkoutSessionManager.detectDefaultLoadMode(merged);
    merged.previousSummary = merged.previousSummary || prevPerf || null;

    if (!Array.isArray(merged.loggedSets) || merged.loggedSets.length === 0) {
      merged.loggedSets = [];
      const numSets = parseInt(merged.sets) || 3;
      for (let i = 1; i <= numSets; i++) {
        let defaultReps = 10;
        if (typeof merged.reps === "string" && merged.reps.includes("-")) {
          defaultReps = parseInt(merged.reps.split("-")[0].trim()) || 10;
        } else if (parseInt(merged.reps)) {
          defaultReps = parseInt(merged.reps);
        }

        const prevSet = prevPerf && Array.isArray(prevPerf.setsLog) ? prevPerf.setsLog[i - 1] : null;
        const recoveredWeight = prevSet && prevSet.weightKg !== undefined
          ? parseFloat(prevSet.weightKg)
          : (prevPerf && prevPerf.weightUsed !== undefined
            ? parseFloat(prevPerf.weightUsed)
            : (merged.suggestedWeightKg !== undefined ? merged.suggestedWeightKg : 20));
        const recoveredReps = prevSet && prevSet.repsDone
          ? parseInt(prevSet.repsDone)
          : (prevPerf && prevPerf.repsDone ? parseInt(prevPerf.repsDone) : defaultReps);

        merged.loggedSets.push({
          setNumber: i,
          targetReps: merged.reps || "8-12",
          referenceWeightKg: prevSet && prevSet.weightKg !== undefined ? parseFloat(prevSet.weightKg) : (prevPerf ? prevPerf.weightUsed : null),
          referenceReps: prevSet && prevSet.repsDone ? parseInt(prevSet.repsDone) : (prevPerf ? prevPerf.repsDone : null),
          weightKg: isNaN(recoveredWeight) ? 0 : recoveredWeight,
          repsDone: isNaN(recoveredReps) ? defaultReps : recoveredReps,
          completed: false
        });
      }
    }
    return merged;
  }

  startWorkout(dayPlan, isRestoration = false) {
    if (isRestoration) {
      return this.activeWorkout;
    }

    this.sessionId = "sess_" + Date.now() + "_" + Math.random().toString(36).substring(2, 6);
    this.activeWorkout = JSON.parse(JSON.stringify(dayPlan));
    this.currentExerciseIndex = 0;
    this.workoutStartTime = Date.now();
    this.isPaused = false;
    this.pausedAccumulatedMs = 0;
    this.lastPauseTimestamp = null;
    this.sessionPRs = [];
    this.substitutionsLog = [];

    this.activeWorkout.exercises = (this.activeWorkout.exercises || []).map(ex => this._normalizeExerciseForSession(ex));

    this.saveSessionStateToDisk();
    return this.activeWorkout;
  }

  saveSessionStateToDisk() {
    if (!this.activeWorkout || !window.UniFitStorage) return;
    const state = {
      sessionId: this.sessionId,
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

  restoreActiveSession() {
    try {
      if (!window.UniFitStorage) return null;
      const state = window.UniFitStorage.get(WorkoutSessionManager.SESSION_STORAGE_KEY, null);
      if (!state || !state.activeWorkout) return null;

      if (Date.now() - state.savedAt > 12 * 3600 * 1000) {
        this.clearSessionStateFromDisk();
        return null;
      }

      this.sessionId = state.sessionId || ("sess_" + (state.workoutStartTime || Date.now()));
      this.activeWorkout = state.activeWorkout;
      this.activeWorkout.exercises = (this.activeWorkout.exercises || []).map(ex => this._normalizeExerciseForSession(ex));
      const exCount = this.activeWorkout.exercises.length;
      this.currentExerciseIndex = (state.currentExerciseIndex >= 0 && state.currentExerciseIndex < exCount) ? state.currentExerciseIndex : 0;
      this.workoutStartTime = state.workoutStartTime || Date.now();
      this.isPaused = state.isPaused || false;
      this.pausedAccumulatedMs = state.pausedAccumulatedMs || 0;
      this.lastPauseTimestamp = state.lastPauseTimestamp || null;
      this.sessionPRs = state.sessionPRs || [];
      this.substitutionsLog = state.substitutionsLog || [];

      if (exCount === 0) {
        this.clearSessionStateFromDisk();
        this.activeWorkout = null;
        return null;
      }

      return this.activeWorkout;
    } catch (e) {
      console.error("Erro ao restaurar sessão ativa:", e);
      return null;
    }
  }

  hasActiveSessionSaved() {
    return !!(window.UniFitStorage && window.UniFitStorage.get(WorkoutSessionManager.SESSION_STORAGE_KEY, null));
  }

  clearSessionStateFromDisk() {
    if (window.UniFitStorage) {
      window.UniFitStorage.remove(WorkoutSessionManager.SESSION_STORAGE_KEY);
    }
  }

  togglePause() {
    if (!this.workoutStartTime) return false;

    if (this.isPaused) {
      if (this.lastPauseTimestamp) {
        this.pausedAccumulatedMs += (Date.now() - this.lastPauseTimestamp);
        this.lastPauseTimestamp = null;
      }
      this.isPaused = false;
      this.saveSessionStateToDisk();
      return false;
    } else {
      this.isPaused = true;
      this.lastPauseTimestamp = Date.now();
      this.stopRestTimer();
      this.saveSessionStateToDisk();
      return true;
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

  getPreviousPerformanceForExercise(exerciseId) {
    if (!exerciseId) return null;
    const history = window.UniFitStorage ? window.UniFitStorage.get("unifit_history", []) : [];

    for (const h of history) {
      if (h.details && Array.isArray(h.details)) {
        const found = h.details.find(d => d.id === exerciseId);
        const hasCompletedSets = found && (found.setsCompleted > 0 || (Array.isArray(found.setsLog) && found.setsLog.some(s => s.completed)));
        if (hasCompletedSets) {
          return {
            date: h.date,
            weightUsed: found.weightUsed,
            setsCompleted: found.setsCompleted,
            repsDone: found.repsDone || 10,
            loadMode: found.loadMode || "total",
            setsLog: Array.isArray(found.setsLog) ? found.setsLog : [],
            feedback: h.feedback || {}
          };
        }
      }
    }

    const prs = window.UniFitStorage ? window.UniFitStorage.get("unifit_personal_records", {}) : {};
    if (prs[exerciseId]) {
      return {
        date: prs[exerciseId].updatedAt || "Melhor histórico",
        weightUsed: prs[exerciseId].maxWeight,
        setsCompleted: 1,
        repsDone: prs[exerciseId].bestSet ? parseInt(prs[exerciseId].bestSet.split("×")[1]) || 10 : 10,
        loadMode: prs[exerciseId].loadMode || "total",
        setsLog: []
      };
    }

    return null;
  }

  setExerciseLoadMode(exerciseIndex, mode) {
    if (!this.activeWorkout || !this.activeWorkout.exercises[exerciseIndex]) return;
    if (!["total", "per_dumbbell", "bodyweight"].includes(mode)) return;
    this.activeWorkout.exercises[exerciseIndex].loadMode = mode;
    this.saveSessionStateToDisk();
  }

  addSetToExercise(exerciseIndex) {
    if (!this.activeWorkout || !this.activeWorkout.exercises[exerciseIndex]) return;
    const ex = this.activeWorkout.exercises[exerciseIndex];
    ex.loggedSets = ex.loggedSets || [];
    const lastSet = ex.loggedSets[ex.loggedSets.length - 1];
    ex.loggedSets.push({
      setNumber: ex.loggedSets.length + 1,
      targetReps: ex.reps || "8-12",
      referenceWeightKg: lastSet ? lastSet.referenceWeightKg : null,
      referenceReps: lastSet ? lastSet.referenceReps : null,
      weightKg: lastSet ? lastSet.weightKg : (ex.suggestedWeightKg || 0),
      repsDone: lastSet ? lastSet.repsDone : 10,
      completed: false
    });
    ex.sets = ex.loggedSets.length;
    ex.completed = false;
    this.saveSessionStateToDisk();
  }

  removeSetFromExercise(exerciseIndex, setIndex) {
    if (!this.activeWorkout || !this.activeWorkout.exercises[exerciseIndex]) return;
    const ex = this.activeWorkout.exercises[exerciseIndex];
    if (!ex.loggedSets || ex.loggedSets.length <= 1) return;
    ex.loggedSets.splice(setIndex, 1);
    ex.loggedSets.forEach((s, idx) => { s.setNumber = idx + 1; });
    ex.sets = ex.loggedSets.length;
    ex.completed = ex.loggedSets.every(s => s.completed);
    this.saveSessionStateToDisk();
  }

  addExerciseToActiveWorkout(exerciseObj) {
    if (!this.activeWorkout || !exerciseObj) return -1;
    this.activeWorkout.exercises = this.activeWorkout.exercises || [];
    const normalized = this._normalizeExerciseForSession(exerciseObj);
    this.activeWorkout.exercises.push(normalized);
    const newIndex = this.activeWorkout.exercises.length - 1;
    this.currentExerciseIndex = newIndex;
    this.saveSessionStateToDisk();
    return newIndex;
  }

  jumpToExercise(index) {
    if (!this.activeWorkout || !Array.isArray(this.activeWorkout.exercises)) return false;
    if (index < 0 || index >= this.activeWorkout.exercises.length) return false;
    this.currentExerciseIndex = index;
    this.saveSessionStateToDisk();
    return true;
  }

  cancelWorkout() {
    this.stopRestTimer();
    this.clearSessionStateFromDisk();
    this.activeWorkout = null;
    this.workoutStartTime = null;
    this.sessionId = null;
    this.isPaused = false;
    this.pausedAccumulatedMs = 0;
    this.lastPauseTimestamp = null;
    this.sessionPRs = [];
    this.substitutionsLog = [];
    return true;
  }

  swapExercise(exerciseIndex, newExercise, reason = "") {
    if (!this.activeWorkout || !this.activeWorkout.exercises[exerciseIndex]) return false;

    const oldEx = this.activeWorkout.exercises[exerciseIndex];
    const numSets = oldEx.loggedSets ? oldEx.loggedSets.length : (oldEx.sets || 3);

    const updatedExercise = {
      ...newExercise,
      sets: numSets,
      reps: oldEx.reps || "8-12",
      restSeconds: newExercise.restSeconds || oldEx.restSeconds || 60,
      suggestedWeightKg: newExercise.suggestedWeightKg !== undefined ? newExercise.suggestedWeightKg : (oldEx.suggestedWeightKg || 20),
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
      reason: reason || newExercise.justification || "Ajuste por disponibilidade/conforto",
      timestamp: new Date().toLocaleTimeString("pt-BR")
    });

    this.activeWorkout.exercises[exerciseIndex] = updatedExercise;
    this.saveSessionStateToDisk();
    return true;
  }

  updateSetValues(exerciseIndex, setIndex, weightKg, repsDone) {
    if (!this.activeWorkout || !this.activeWorkout.exercises[exerciseIndex]) return;
    const ex = this.activeWorkout.exercises[exerciseIndex];
    if (!ex || !ex.loggedSets || !ex.loggedSets[setIndex]) return;
    const targetSet = ex.loggedSets[setIndex];
    if (weightKg !== undefined && weightKg !== "") targetSet.weightKg = Math.max(0, parseFloat(weightKg) || 0);
    if (repsDone !== undefined && repsDone !== "") targetSet.repsDone = Math.max(1, parseInt(repsDone) || 1);
    this.saveSessionStateToDisk();
  }

  toggleSetCompletion(exerciseIndex, setIndex, weightKg, repsDone) {
    const ex = this.activeWorkout && this.activeWorkout.exercises[exerciseIndex];
    if (!ex || !ex.loggedSets[setIndex]) return false;

    const targetSet = ex.loggedSets[setIndex];
    targetSet.completed = !targetSet.completed;
    targetSet.weightKg = weightKg !== undefined && weightKg !== "" ? Math.max(0, parseFloat(weightKg) || 0) : targetSet.weightKg;
    targetSet.repsDone = repsDone !== undefined && repsDone !== "" ? Math.max(1, parseInt(repsDone) || 1) : targetSet.repsDone;

    ex.completed = ex.loggedSets.every(s => s.completed);

    if (targetSet.completed) {
      this.checkAndRecordPRs(ex.id, ex.name, targetSet.weightKg, targetSet.repsDone);
      this.checkProgressiveOverload(ex);
    }

    this.saveSessionStateToDisk();
    return targetSet.completed;
  }

  checkAndRecordPRs(exerciseId, exerciseName, weightKg, repsDone) {
    if (!exerciseId || weightKg === undefined || weightKg <= 0 || !repsDone) return;

    const prKey = "unifit_personal_records";
    const prHistoryKey = "unifit_pr_history";
    const rawPRs = window.UniFitStorage ? window.UniFitStorage.get(prKey, {}) : {};
    const prHistory = window.UniFitStorage ? window.UniFitStorage.get(prHistoryKey, []) : [];
    const existingPR = rawPRs[exerciseId] || { maxWeight: 0, bestSet: "", maxVolume: 0 };

    let isNewRecord = false;
    let recordMessage = "";
    const todayStr = new Date().toISOString().split("T")[0];

    if (weightKg > existingPR.maxWeight) {
      const prevWeight = existingPR.maxWeight;
      existingPR.maxWeight = weightKg;
      existingPR.bestSet = `${weightKg} kg × ${repsDone} reps`;
      existingPR.updatedAt = todayStr;
      isNewRecord = true;
      recordMessage = `🏆 NOVO RECORDE DE CARGA! ${exerciseName}: ${weightKg} kg (+${weightKg - prevWeight} kg)`;

      this.sessionPRs.push({
        exerciseName,
        type: "Carga Máxima",
        value: `${weightKg} kg`,
        previous: prevWeight > 0 ? `${prevWeight} kg` : "Primeiro registro"
      });

      prHistory.unshift({
        id: "pr_" + Date.now(),
        date: todayStr,
        exerciseId,
        exerciseName,
        weightKg,
        reps: repsDone,
        previousWeightKg: prevWeight
      });
    }

    const currentVolume = weightKg * repsDone;
    if (currentVolume > (existingPR.maxVolume || 0)) {
      existingPR.maxVolume = currentVolume;
      if (!isNewRecord) {
        existingPR.bestSet = existingPR.bestSet || `${weightKg} kg × ${repsDone} reps`;
        existingPR.updatedAt = todayStr;
      }
    }

    if (isNewRecord || currentVolume >= (existingPR.maxVolume || 0)) {
      rawPRs[exerciseId] = existingPR;
      if (window.UniFitStorage) {
        window.UniFitStorage.set(prKey, rawPRs);
        if (isNewRecord) window.UniFitStorage.set(prHistoryKey, prHistory);
      }
      if (isNewRecord && window.showUniFitToast) {
        window.showUniFitToast(recordMessage, "green");
      }
      if (isNewRecord && window.UniFitNotificationManager) {
        window.UniFitNotificationManager.addNotification(
          "Novo Recorde Pessoal (PR)!",
          `${exerciseName}: ${weightKg} kg × ${repsDone} reps`,
          "pr"
        );
      }
    }
  }

  checkProgressiveOverload(exercise) {
    if (!exercise || !exercise.loggedSets) return;
    const allMaxReps = exercise.loggedSets.every(s => s.completed && s.repsDone >= 12);

    if (allMaxReps && window.showUniFitToast) {
      const currentWeight = exercise.loggedSets[0]?.weightKg || 20;
      if (currentWeight > 0) {
        const suggestedWeight = Math.round(currentWeight * 1.05 + 1);
        window.showUniFitToast(`💡 Sobrecarga Progressiva: Você completou todas as repetições! Considere evoluir para ${suggestedWeight} kg na próxima sessão.`, "green");
      }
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
    this.timerTotalSeconds = seconds || 60;
    this.timerSecondsRemaining = seconds || 60;

    if (onTickCallback) onTickCallback(this.timerSecondsRemaining, this.timerTotalSeconds);

    this.timerInterval = setInterval(() => {
      if (this.isPaused) return;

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

      gain.gain.setValueAtTime(0.25, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.5);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 0.5);
    } catch (e) { }
  }

  calculateTotalProgress() {
    if (!this.activeWorkout || !this.activeWorkout.exercises) return 0;
    let totalSets = 0;
    let completedSets = 0;

    this.activeWorkout.exercises.forEach(ex => {
      (ex.loggedSets || []).forEach(s => {
        totalSets++;
        if (s.completed) completedSets++;
      });
    });

    return totalSets > 0 ? Math.round((completedSets / totalSets) * 100) : 0;
  }

  finishWorkoutSession(feedbackData = {}) {
    if (!this.workoutStartTime || !this.activeWorkout) return null;

    this.stopRestTimer();

    const currentSessionId = this.sessionId || ("sess_" + this.workoutStartTime);
    const historyList = window.UniFitStorage ? window.UniFitStorage.get("unifit_history", []) : [];

    // Prevenção estrita de registros duplicados para a mesma sessão ativa
    const existingSameSession = historyList.find(h => h.id === currentSessionId || h.sessionId === currentSessionId);
    if (existingSameSession) {
      this.clearSessionStateFromDisk();
      this.activeWorkout = null;
      this.workoutStartTime = null;
      this.sessionId = null;
      return existingSameSession;
    }

    let effectiveElapsedMs = Date.now() - this.workoutStartTime - this.pausedAccumulatedMs;
    if (this.isPaused && this.lastPauseTimestamp) {
      effectiveElapsedMs -= (Date.now() - this.lastPauseTimestamp);
    }
    const durationMinutes = Math.max(1, Math.round(effectiveElapsedMs / 60000));

    let totalTonnageKg = 0;
    let completedSetsCount = 0;
    let totalSetsPlanned = 0;

    (this.activeWorkout.exercises || []).forEach(ex => {
      if (ex.loggedSets) {
        totalSetsPlanned += ex.loggedSets.length;
        const exMode = ex.loadMode || WorkoutSessionManager.detectDefaultLoadMode(ex);
        totalTonnageKg += WorkoutSessionManager.computeExerciseTonnage(ex.loggedSets, exMode);
        completedSetsCount += ex.loggedSets.filter(s => s.completed).length;
      }
    });

    const xpEarned = completedSetsCount > 0 ? 100 + (completedSetsCount * 15) : 30;
    const previousWorkout = historyList.length > 0 ? historyList[0] : null;

    let comparison = {
      tonnageDiff: 0,
      tonnageText: "Primeiro treino registrado!",
      durationDiff: 0,
      durationText: "Primeira sessão registrada!"
    };

    if (previousWorkout && previousWorkout.totalTonnageKg !== undefined) {
      const diffKg = totalTonnageKg - previousWorkout.totalTonnageKg;
      const pct = previousWorkout.totalTonnageKg > 0 ? Math.round((diffKg / previousWorkout.totalTonnageKg) * 100) : 0;
      if (diffKg >= 0) {
        comparison.tonnageText = `📈 +${diffKg.toLocaleString("pt-BR")} kg (${pct >= 0 ? '+' + pct : pct}%) em relação ao treino anterior`;
      } else {
        comparison.tonnageText = `📉 ${diffKg.toLocaleString("pt-BR")} kg em relação ao treino anterior`;
      }
      comparison.tonnageDiff = diffKg;

      const durDiff = durationMinutes - (previousWorkout.durationMinutes || durationMinutes);
      comparison.durationDiff = durDiff;
      comparison.durationText = durDiff <= 0
        ? `⚡ Mais eficiente: ${Math.abs(durDiff)} min a menos que o anterior`
        : `⏱️ Treino ${durDiff} min mais longo que o anterior`;
    }

    const historyEntry = {
      id: currentSessionId,
      sessionId: currentSessionId,
      date: new Date().toISOString().split("T")[0],
      completedAt: new Date().toISOString(),
      workoutTitle: this.activeWorkout.title || this.activeWorkout.dayName || "Treino Concluído",
      durationMinutes,
      totalSetsPlanned,
      completedSetsCount,
      exercisesCompleted: (this.activeWorkout.exercises || []).filter(ex => ex.completed).length,
      totalExercisesCount: (this.activeWorkout.exercises || []).length,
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
      details: (this.activeWorkout.exercises || []).map(ex => {
        const setsList = ex.loggedSets || [];
        const exMode = ex.loadMode || WorkoutSessionManager.detectDefaultLoadMode(ex);
        const doneSets = setsList.filter(s => s.completed);
        const refSets = doneSets.length > 0 ? doneSets : setsList;
        const maxWeight = refSets.reduce((mx, s) => Math.max(mx, parseFloat(s.weightKg) || 0), 0);
        const avgReps = refSets.length > 0
          ? Math.round(refSets.reduce((sum, s) => sum + (parseInt(s.repsDone) || 10), 0) / refSets.length)
          : 10;

        return {
          id: ex.id,
          name: ex.name,
          category: ex.category,
          loadMode: exMode,
          setsCompleted: doneSets.length,
          totalSets: setsList.length,
          weightUsed: maxWeight,
          repsDone: avgReps,
          tonnageKg: WorkoutSessionManager.computeExerciseTonnage(setsList, exMode),
          setsLog: setsList.map(s => ({
            setNumber: s.setNumber,
            weightKg: parseFloat(s.weightKg) || 0,
            repsDone: parseInt(s.repsDone) || 0,
            completed: !!s.completed
          }))
        };
      })
    };

    historyList.unshift(historyEntry);
    if (window.UniFitStorage) {
      window.UniFitStorage.set("unifit_history", historyList);
    }

    if (window.UniFitGamification) {
      // Passa currentSessionId para evitar concessão de XP duplicado
      window.UniFitGamification.addXP(xpEarned, currentSessionId);
    }

    this.clearSessionStateFromDisk();
    this.activeWorkout = null;
    this.workoutStartTime = null;
    this.sessionId = null;

    return historyEntry;
  }

  static updateHistoryExerciseRecord(historyId, exerciseIdx, updatedSetsLog = [], updatedLoadMode = null) {
    if (!window.UniFitStorage) return null;
    const historyList = window.UniFitStorage.get("unifit_history", []);
    const targetSession = historyList.find(h => h.id === historyId || h.sessionId === historyId);
    if (!targetSession || !Array.isArray(targetSession.details) || !targetSession.details[exerciseIdx]) {
      return null;
    }

    const detail = targetSession.details[exerciseIdx];
    const mode = updatedLoadMode || detail.loadMode || "total";
    const cleanSets = (updatedSetsLog || []).map((s, idx) => ({
      setNumber: idx + 1,
      weightKg: Math.max(0, parseFloat(s.weightKg) || 0),
      repsDone: Math.max(1, parseInt(s.repsDone) || 1),
      completed: s.completed !== false
    }));

    const doneSets = cleanSets.filter(s => s.completed);
    const maxWeight = doneSets.reduce((mx, s) => Math.max(mx, s.weightKg), 0);
    const avgReps = doneSets.length > 0
      ? Math.round(doneSets.reduce((sum, s) => sum + s.repsDone, 0) / doneSets.length)
      : (detail.repsDone || 10);

    detail.loadMode = mode;
    detail.setsLog = cleanSets;
    detail.totalSets = cleanSets.length;
    detail.setsCompleted = doneSets.length;
    detail.weightUsed = maxWeight;
    detail.repsDone = avgReps;
    detail.tonnageKg = WorkoutSessionManager.computeExerciseTonnage(cleanSets, mode);

    // Recalcula métricas globais da sessão editada
    let newTotalTonnage = 0;
    let newCompletedSets = 0;
    let newExercisesCompleted = 0;

    targetSession.details.forEach(d => {
      const dMode = d.loadMode || "total";
      const dSets = Array.isArray(d.setsLog) ? d.setsLog : [];
      if (dSets.length > 0) {
        newTotalTonnage += WorkoutSessionManager.computeExerciseTonnage(dSets, dMode);
        const doneCnt = dSets.filter(s => s.completed).length;
        newCompletedSets += doneCnt;
        if (doneCnt >= dSets.length) newExercisesCompleted++;
      } else {
        const mult = dMode === "per_dumbbell" ? 2 : 1;
        newTotalTonnage += (Number(d.weightUsed) || 0) * mult * (Number(d.repsDone) || 10) * (Number(d.setsCompleted) || 0);
        newCompletedSets += Number(d.setsCompleted) || 0;
      }
    });

    targetSession.totalTonnageKg = Math.round(newTotalTonnage * 10) / 10;
    targetSession.completedSetsCount = newCompletedSets;
    targetSession.exercisesCompleted = newExercisesCompleted;
    targetSession.editedAt = new Date().toISOString();

    window.UniFitStorage.set("unifit_history", historyList);

    // Atualiza Recorde Pessoal caso a carga editada supere o recorde anterior
    if (detail.id && maxWeight > 0) {
      const prs = window.UniFitStorage.get("unifit_personal_records", {});
      const prev = prs[detail.id] || { maxWeight: 0, maxVolume: 0 };
      if (maxWeight > (prev.maxWeight || 0)) {
        prs[detail.id] = {
          maxWeight,
          loadMode: mode,
          bestSet: `${maxWeight} kg × ${avgReps} reps`,
          maxVolume: Math.max(prev.maxVolume || 0, maxWeight * avgReps),
          updatedAt: targetSession.date
        };
        window.UniFitStorage.set("unifit_personal_records", prs);
      }
    }

    return targetSession;
  }
}

const workoutSessionInstance = new WorkoutSessionManager();
window.workoutSessionInstance = workoutSessionInstance;
window.WorkoutSessionManager = WorkoutSessionManager;
