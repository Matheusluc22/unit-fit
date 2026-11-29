/* ==========================================================================
   UNIFIT MAIN APPLICATION CONTROLLER & ROUTER v5.0
   Controlador principal, navegação responsiva, montador de treinos com divisões
   e volumes oficiais, modo de treino ao vivo com pausa/retomada e persistência,
   substituição inteligente, acompanhamento de evolução e gamificação.
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  // 1. Inicializar dados de demonstração caso seja primeira execução
  UniFitAuth.initDemoUserIfEmpty();

  // 2. Função Global de Toast Notifications
  window.showUniFitToast = function (message, type = "green") {
    const container = document.getElementById("toast-container");
    if (!container) return;

    const toast = document.createElement("div");
    toast.className = `toast toast-${type}`;
    const iconClass = type === "red" ? "fa-circle-xmark" : type === "yellow" ? "fa-triangle-exclamation" : "fa-circle-check";
    const iconColor = type === "red" ? "#EF4444" : type === "yellow" ? "#FBBF24" : "#4ADE80";

    toast.innerHTML = `
      <i class="fa-solid ${iconClass}" style="color: ${iconColor};"></i>
      <span>${message}</span>
    `;

    container.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = "0";
      toast.style.transform = "translateX(50px)";
      setTimeout(() => toast.remove(), 300);
    }, 4000);
  };

  // 3. Sistema de Roteamento entre Seções (Desktop + Mobile)
  window.showSection = function (sectionId) {
    const sections = document.querySelectorAll(".app-section");
    sections.forEach(s => s.classList.remove("active"));

    const target = document.getElementById(sectionId);
    if (target) {
      target.classList.add("active");
      window.scrollTo({ top: 0, behavior: "smooth" });

      // Atualiza links superiores
      document.querySelectorAll(".nav-link").forEach(link => {
        if (link.getAttribute("onclick") && link.getAttribute("onclick").includes(sectionId)) {
          link.classList.add("active");
        } else {
          link.classList.remove("active");
        }
      });

      // Atualiza bottom nav mobile
      document.querySelectorAll(".mobile-nav-item").forEach(item => {
        if (item.getAttribute("onclick") && item.getAttribute("onclick").includes(sectionId)) {
          item.classList.add("active");
        } else {
          item.classList.remove("active");
        }
      });

      // Executa renderizadores específicos de cada seção
      if (sectionId === "dashboard-section") {
        renderDashboard();
        if (typeof initLeafletMap === 'function') setTimeout(() => initLeafletMap('dash-map'), 150);
      }
      if (sectionId === "landing-section") {
        if (typeof initLeafletMap === 'function') setTimeout(() => initLeafletMap('map'), 150);
      }
      if (sectionId === "map-section") {
        if (typeof initLeafletMap === 'function') setTimeout(() => initLeafletMap('sec-map'), 150);
      }
      if (sectionId === "workout-builder-section") renderWorkoutBuilderScreen();
      if (sectionId === "exercise-bank-section") renderExerciseBank();
      if (sectionId === "evolution-section") renderEvolutionSection();
      if (sectionId === "progress-section") renderProgressSection();
      if (sectionId === "profile-section") renderProfileSection();
      if (sectionId === "admin-section") renderAdminPanel();
    }
  };

  // Navbar Scroll Background
  const navbar = document.querySelector(".navbar");
  window.addEventListener("scroll", () => {
    if (window.scrollY > 40) {
      navbar?.classList.add("scrolled");
    } else {
      navbar?.classList.remove("scrolled");
    }
  });

  window.updateNavbarAuthUI = function () {
    const navActions = document.querySelector(".nav-actions");
    if (!navActions) return;
    const user = UniFitAuth.getCurrentUser();
    if (user && UniFitAuth.isAuthenticated()) {
      navActions.innerHTML = `
        <button class="btn btn-secondary btn-sm" onclick="showSection('profile-section')">
          <i class="fa-solid fa-circle-user"></i> Olá, ${user.name.split(" ")[0]}
        </button>
        <button class="btn btn-primary btn-sm" onclick="showSection('dashboard-section')">
          <i class="fa-solid fa-gauge-high"></i> Dashboard
        </button>
      `;
    } else {
      navActions.innerHTML = `
        <button class="btn btn-secondary btn-sm" onclick="openModal('auth-modal')">
          <i class="fa-solid fa-user"></i> Entrar
        </button>
        <button class="btn btn-primary btn-sm" onclick="openModal('onboarding-modal')">
          <i class="fa-solid fa-bolt"></i> Criar Ficha IA
        </button>
      `;
    }
  };

  // Modals Open / Close
  window.openModal = function (modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
      modal.classList.add("active");
      document.body.style.overflow = "hidden";
    }
  };

  window.closeModal = function (modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
      modal.classList.remove("active");
      const activeModals = document.querySelectorAll(".modal-overlay.active");
      if (activeModals.length === 0) {
        document.body.style.overflow = "";
      }
    }
  };

  document.querySelectorAll(".modal-overlay").forEach(overlay => {
    overlay.addEventListener("click", (e) => {
      if (e.target === overlay) {
        window.closeModal(overlay.id);
      }
    });
  });

  // ==========================================================================
  // DASHBOARD INTELIGENTE
  // ==========================================================================
  function renderDashboard() {
    const user = UniFitAuth.getCurrentUser();
    if (!user) return;

    // Saudação personalizada
    document.getElementById("dash-user-name").innerText = user.name.split(" ")[0];
    document.getElementById("dash-goal-text").innerText = user.goal;

    // Histórico Real
    const historyList = window.UniFitStorage ? window.UniFitStorage.get("unifit_history", []) : [];

    // Estado para novo usuário (sem treinos)
    const newUserBanner = document.getElementById("dash-new-user-banner");
    if (newUserBanner) {
      newUserBanner.style.display = historyList.length === 0 ? "block" : "none";
    }

    // Frequência Semanal Real
    const targetDays = user.daysPerWeek || 4;
    const now = new Date();
    const dayOfWeek = now.getDay();
    const distanceToMonday = (dayOfWeek + 6) % 7;
    const monday = new Date(now);
    monday.setDate(now.getDate() - distanceToMonday);
    monday.setHours(0, 0, 0, 0);

    const workoutsThisWeek = historyList.filter(h => new Date(h.date + "T00:00:00") >= monday);
    const completedThisWeek = workoutsThisWeek.length;

    const freqEl = document.getElementById("dash-weekly-freq");
    if (freqEl) freqEl.innerText = `${completedThisWeek} / ${targetDays} Treinos`;

    const weeklyPct = Math.min(100, Math.round((completedThisWeek / targetDays) * 100));
    const weeklyPctEl = document.getElementById("dash-weekly-pct-text");
    if (weeklyPctEl) weeklyPctEl.innerText = `${weeklyPct}%`;

    const weeklyBar = document.getElementById("dash-weekly-progress-bar");
    if (weeklyBar) weeklyBar.style.width = `${weeklyPct}%`;

    const weeklyTargetBadge = document.getElementById("dash-weekly-target-badge");
    if (weeklyTargetBadge) weeklyTargetBadge.innerText = `Meta: ${targetDays} Treinos/Sem`;

    // Volume Total Registrado
    const totalTonnage = historyList.reduce((acc, h) => acc + (h.totalTonnageKg || 0), 0);
    const tonnageEl = document.getElementById("dash-total-tonnage");
    if (tonnageEl) tonnageEl.innerText = `${totalTonnage.toLocaleString("pt-BR")} kg`;

    // Consistência / Streaks
    const streakDays = UniFitGamification.recalculateStreaks();
    const streakEl = document.getElementById("dash-streak");
    if (streakEl) streakEl.innerText = `🔥 ${streakDays} Dias`;

    // Proteção Articular
    const injCountEl = document.getElementById("dash-injuries-count");
    if (injCountEl) {
      if (user.injuries && !user.injuries.includes("Nenhuma")) {
        injCountEl.innerText = `${user.injuries.length} Proteções Ativas`;
      } else {
        injCountEl.innerText = "Sem Limitações (100%)";
      }
    }

    // Nível e XP
    const gData = UniFitGamification.getGamificationData();
    const lvlInfo = UniFitGamification.calculateLevel(gData.xp);

    document.getElementById("dash-level-title").innerText = `Nível ${lvlInfo.level} • ${lvlInfo.title}`;
    document.getElementById("dash-xp-badge").innerText = `+${lvlInfo.nextLevelXp - lvlInfo.currentLevelXp} XP para Nível ${lvlInfo.level + 1}`;
    const xpBar = document.getElementById("dash-xp-progress");
    if (xpBar) xpBar.style.width = `${lvlInfo.percentage}%`;

    // Card do Treino de Hoje
    const plan = window.UniFitStorage.get(UniFitAuth.STORAGE_KEYS.PLAN);
    if (plan) {
      try {
        const todayWorkout = (plan.daysPlan && plan.daysPlan.length > 0) ? plan.daysPlan[0] : null;

        if (todayWorkout) {
          document.getElementById("today-workout-title").innerText = todayWorkout.title || todayWorkout.dayName;
          document.getElementById("today-ex-count").innerText = `${todayWorkout.exercises.length} Exercícios`;
          document.getElementById("today-est-time").innerText = `${todayWorkout.estimatedMinutes || 45} Min`;

          const muscleCategories = [...new Set(todayWorkout.exercises.map(e => e.category))].join(", ");
          document.getElementById("today-muscles").innerText = muscleCategories || "Geral";
          document.getElementById("today-split-name").innerText = `${plan.splitName || 'Personalizada'} • ${plan.volumeName || 'Médio'}`;

          const listContainer = document.getElementById("today-workout-exercises-list");
          if (listContainer) {
            listContainer.innerHTML = todayWorkout.exercises.map(ex => `
              <div style="display: flex; align-items: center; justify-content: space-between; padding: 0.85rem 1rem; background: rgba(30, 41, 59, 0.5); border-radius: 10px; margin-bottom: 0.6rem; border: 1px solid var(--border-color);">
                <div>
                  <div style="font-weight: 600; color: #FFFFFF; font-size: 0.98rem;">${ex.name}</div>
                  <div style="font-size: 0.82rem; color: #9CA3AF;">${ex.sets} Séries × ${ex.reps} reps | Carga Sugerida: <strong style="color:#4ADE80;">${ex.suggestedWeightKg || 20} kg</strong> | Descanso: ${ex.restSeconds || 60}s</div>
                </div>
                <span class="badge badge-green">${ex.category}</span>
              </div>
            `).join("");
          }
        }
      } catch (e) {
        console.error("Erro ao renderizar plano do dashboard:", e);
      }
    }

    // Último Treino Concluído
    if (historyList.length > 0) {
      const last = historyList[0];
      document.getElementById("dash-last-date").innerText = new Date(last.date + "T00:00:00").toLocaleDateString("pt-BR", { day: "numeric", month: "short", year: "numeric" });
      document.getElementById("dash-last-title").innerText = last.workoutTitle;
      document.getElementById("dash-last-duration").innerText = `⏱️ ${last.durationMinutes} min`;
      document.getElementById("dash-last-tonnage").innerText = `🏋️ ${last.totalTonnageKg.toLocaleString("pt-BR")} kg`;
      document.getElementById("dash-last-xp").innerText = `+${last.xpEarned} XP`;
    }

    // Recordes Pessoais Recentes (PRs Reais)
    const prs = window.UniFitStorage ? window.UniFitStorage.get("unifit_personal_records", {}) : {};
    const prContainer = document.getElementById("dash-prs-list");
    if (prContainer) {
      const prEntries = Object.entries(prs);
      if (prEntries.length === 0) {
        prContainer.innerHTML = `<span style="font-size: 0.85rem; color: #9CA3AF;">Nenhum recorde registrado ainda. Inicie seu treino para marcar seu primeiro PR!</span>`;
      } else {
        prContainer.innerHTML = prEntries.slice(0, 3).map(([exId, pr]) => {
          const ex = window.EXERCISES_DATABASE ? window.EXERCISES_DATABASE.find(e => e.id === exId) : null;
          const exName = ex ? ex.name : exId;
          return `
            <div style="display: flex; justify-content: space-between; align-items: center; padding: 0.5rem 0.75rem; background: rgba(15,23,42,0.6); border-radius: 8px; border: 1px solid var(--border-color); font-size: 0.85rem;">
              <span style="color: #FFFFFF; font-weight: 500;">${exName}</span>
              <strong style="color: #FBBF24;">🏆 ${pr.maxWeight} kg</strong>
            </div>
          `;
        }).join("");
      }
    }
  }

  // ==========================================================================
  // MONTADOR DE TREINOS PERSONALIZADOS
  // ==========================================================================
  let tempBuilderExercises = [];
  let swapExerciseTargetIndex = null;
  let swapMode = "builder"; // "builder" ou "live"

  function renderWorkoutBuilderScreen() {
    const customList = UniFitWorkoutBuilder.getCustomWorkouts();
    const container = document.getElementById("custom-workouts-list");
    if (container) {
      if (customList.length === 0) {
        container.innerHTML = `<p style="color: #9CA3AF; font-size: 0.9rem;">Nenhum treino personalizado salvo ainda.</p>`;
      } else {
        container.innerHTML = customList.map(w => {
          const divInfo = UniFitAlgorithm.SUPPORTED_DIVISIONS[w.division] || { name: w.division || "Personalizada" };
          const volInfo = UniFitAlgorithm.SUPPORTED_VOLUMES[w.volume] || { label: "Médio" };
          return `
            <div class="glass-card" style="padding: 1.25rem;">
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.75rem; flex-wrap: wrap; gap: 0.5rem;">
                <div>
                  <div style="display: flex; gap: 0.4rem; margin-bottom: 0.25rem;">
                    <span class="badge badge-green">${divInfo.name || 'Personalizada'}</span>
                    <span class="badge badge-gray">${volInfo.label || 'Médio'}</span>
                  </div>
                  <h4 style="font-size: 1.15rem; margin: 0; color: #FFFFFF;">${w.title}</h4>
                </div>
                <button class="btn btn-primary btn-sm" onclick="startCustomWorkoutSession('${w.id}')">
                  <i class="fa-solid fa-play"></i> Iniciar Treino
                </button>
              </div>
              <div style="font-size: 0.85rem; color: #9CA3AF; margin-bottom: 1rem;">
                ${w.exercises.length} Exercícios: ${w.exercises.map(e => e.name).slice(0, 3).join(", ")}${w.exercises.length > 3 ? '...' : ''}
              </div>
              <div style="display: flex; gap: 0.5rem; flex-wrap: wrap;">
                <button class="btn btn-secondary btn-sm" onclick="editCustomWorkoutInBuilder('${w.id}')"><i class="fa-solid fa-pen"></i> Editar</button>
                <button class="btn btn-secondary btn-sm" onclick="duplicateCustomWorkout('${w.id}')"><i class="fa-solid fa-copy"></i> Duplicar</button>
                <button class="btn btn-secondary btn-sm" style="color: #EF4444;" onclick="deleteCustomWorkout('${w.id}')"><i class="fa-solid fa-trash"></i> Excluir</button>
              </div>
            </div>
          `;
        }).join("");
      }
    }

    if (tempBuilderExercises.length === 0) {
      // Carrega exercícios do primeiro treino personalizado existente como base inicial
      if (customList.length > 0) {
        tempBuilderExercises = JSON.parse(JSON.stringify(customList[0].exercises));
        document.getElementById("builder-title").value = customList[0].title;
        document.getElementById("builder-division").value = customList[0].division || "upper_lower";
        selectBuilderVolume(customList[0].volume || "medio");
      }
    }

    renderBuilderSelectedExercisesList();
  }

  window.selectBuilderVolume = function (volKey) {
    document.getElementById("builder-volume").value = volKey;
    document.querySelectorAll(".selector-card[id^='vol-card-']").forEach(c => c.classList.remove("selected"));
    const target = document.getElementById(`vol-card-${volKey}`);
    if (target) target.classList.add("selected");

    // Ajusta séries nos exercícios já presentes
    const volConfig = UniFitAlgorithm.SUPPORTED_VOLUMES[volKey] || UniFitAlgorithm.SUPPORTED_VOLUMES.medio;
    tempBuilderExercises.forEach(ex => {
      ex.sets = volConfig.baseSets;
    });
    renderBuilderSelectedExercisesList();
  };

  window.handleBuilderDivisionChange = function (divKey) {
    const divConfig = UniFitAlgorithm.SUPPORTED_DIVISIONS[divKey];
    const descEl = document.getElementById("builder-division-desc");
    if (descEl && divConfig) {
      descEl.innerText = `${divConfig.shortDesc} ${divConfig.weeklyPlanText}`;
    }
  };

  function renderBuilderSelectedExercisesList() {
    const listEl = document.getElementById("builder-selected-exercises-list");
    const countEl = document.getElementById("builder-ex-count");
    if (countEl) countEl.innerText = tempBuilderExercises.length;
    if (!listEl) return;

    if (tempBuilderExercises.length === 0) {
      listEl.innerHTML = `<p style="color: #9CA3AF; font-size: 0.9rem; text-align: center; padding: 1.5rem 0;">Nenhum exercício adicionado. Adicione exercícios da biblioteca ou gere sugestões automáticas.</p>`;
      return;
    }

    listEl.innerHTML = tempBuilderExercises.map((ex, idx) => `
      <div class="builder-exercise-card">
        <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.5rem;">
          <div style="display: flex; align-items: center; gap: 0.5rem;">
            <div style="display: flex; flex-direction: column; gap: 2px;">
              <button type="button" class="btn-icon" style="height: 18px; width: 22px; font-size: 0.65rem;" onclick="moveBuilderExercise(${idx}, -1)" ${idx === 0 ? 'disabled style="opacity:0.3"' : ''}>▲</button>
              <button type="button" class="btn-icon" style="height: 18px; width: 22px; font-size: 0.65rem;" onclick="moveBuilderExercise(${idx}, 1)" ${idx === tempBuilderExercises.length - 1 ? 'disabled style="opacity:0.3"' : ''}>▼</button>
            </div>
            <div>
              <strong style="color: #FFFFFF; font-size: 1rem;">${idx + 1}. ${ex.name}</strong>
              <div style="font-size: 0.78rem; color: #9CA3AF;">${ex.category} • ${ex.equipment || 'Geral'}</div>
            </div>
          </div>
          <div style="display: flex; gap: 0.4rem;">
            <button type="button" class="btn-icon" title="Substituição Inteligente" onclick="openBuilderExerciseSwapModal(${idx})"><i class="fa-solid fa-arrows-rotate"></i></button>
            <button type="button" class="btn-icon btn-danger" title="Remover Exercício" onclick="removeBuilderExercise(${idx})"><i class="fa-solid fa-xmark"></i></button>
          </div>
        </div>

        <div class="grid-4" style="gap: 0.5rem; margin-top: 0.75rem;">
          <div>
            <label style="font-size: 0.72rem; color: #9CA3AF; display:block;">Séries</label>
            <input type="number" class="form-control" style="padding: 0.35rem 0.5rem; font-size: 0.85rem;" value="${ex.sets || 3}" min="1" max="8" onchange="tempBuilderExercises[${idx}].sets = parseInt(this.value)||3">
          </div>
          <div>
            <label style="font-size: 0.72rem; color: #9CA3AF; display:block;">Reps</label>
            <input type="text" class="form-control" style="padding: 0.35rem 0.5rem; font-size: 0.85rem;" value="${ex.reps || '8-12'}" onchange="tempBuilderExercises[${idx}].reps = this.value">
          </div>
          <div>
            <label style="font-size: 0.72rem; color: #9CA3AF; display:block;">Carga Sug. (kg)</label>
            <input type="number" class="form-control" style="padding: 0.35rem 0.5rem; font-size: 0.85rem;" value="${ex.suggestedWeightKg || 20}" onchange="tempBuilderExercises[${idx}].suggestedWeightKg = parseFloat(this.value)||0">
          </div>
          <div>
            <label style="font-size: 0.72rem; color: #9CA3AF; display:block;">Descanso (s)</label>
            <input type="number" class="form-control" style="padding: 0.35rem 0.5rem; font-size: 0.85rem;" value="${ex.restSeconds || 60}" step="15" onchange="tempBuilderExercises[${idx}].restSeconds = parseInt(this.value)||60">
          </div>
        </div>
      </div>
    `).join("");
  }

  window.moveBuilderExercise = function (idx, direction) {
    const targetIdx = idx + direction;
    if (targetIdx < 0 || targetIdx >= tempBuilderExercises.length) return;
    const temp = tempBuilderExercises[idx];
    tempBuilderExercises[idx] = tempBuilderExercises[targetIdx];
    tempBuilderExercises[targetIdx] = temp;
    renderBuilderSelectedExercisesList();
  };

  window.removeBuilderExercise = function (idx) {
    tempBuilderExercises.splice(idx, 1);
    renderBuilderSelectedExercisesList();
  };

  window.resetBuilderFormToNew = function () {
    document.getElementById("builder-workout-id").value = "";
    document.getElementById("builder-title").value = "Novo Treino Personalizado";
    tempBuilderExercises = [];
    renderBuilderSelectedExercisesList();
  };

  window.editCustomWorkoutInBuilder = function (workoutId) {
    const w = UniFitWorkoutBuilder.getWorkoutById(workoutId);
    if (!w) return;
    document.getElementById("builder-workout-id").value = w.id;
    document.getElementById("builder-title").value = w.title;
    document.getElementById("builder-division").value = w.division || "upper_lower";
    document.getElementById("builder-goal").value = w.objective || "Hipertrofia";
    selectBuilderVolume(w.volume || "medio");
    tempBuilderExercises = JSON.parse(JSON.stringify(w.exercises));
    renderBuilderSelectedExercisesList();
    window.scrollTo({ top: document.getElementById("workout-builder-section").offsetTop - 80, behavior: "smooth" });
  };

  window.generateAutoExercisesForBuilder = function () {
    const user = UniFitAuth.getCurrentUser() || {};
    const division = document.getElementById("builder-division").value || "upper_lower";
    const volume = document.getElementById("builder-volume").value || "medio";
    const goal = document.getElementById("builder-goal").value || "Hipertrofia";

    const generated = UniFitAlgorithm.generateWorkoutPlan({
      ...user,
      division,
      volume,
      goal
    });

    if (generated && generated.daysPlan && generated.daysPlan.length > 0) {
      tempBuilderExercises = JSON.parse(JSON.stringify(generated.daysPlan[0].exercises));
      renderBuilderSelectedExercisesList();
      showUniFitToast("Exercícios sugeridos gerados com sucesso!", "green");
    }
  };

  window.handleSaveCustomWorkout = function (e) {
    e.preventDefault();
    const title = document.getElementById("builder-title").value.trim();
    const division = document.getElementById("builder-division").value;
    const volume = document.getElementById("builder-volume").value;
    const goal = document.getElementById("builder-goal").value;

    if (tempBuilderExercises.length === 0) {
      showUniFitToast("Adicione pelo menos 1 exercício à ficha!", "red");
      return;
    }

    const workoutObj = {
      id: document.getElementById("builder-workout-id").value || "custom_" + Date.now(),
      title,
      division,
      volume,
      objective: goal,
      exercises: tempBuilderExercises
    };

    UniFitWorkoutBuilder.saveWorkout(workoutObj);
    showUniFitToast("Treino personalizado salvo com sucesso!", "green");
    renderWorkoutBuilderScreen();
    renderDashboard();
  };

  window.startCustomWorkoutSession = function (workoutId) {
    const w = UniFitWorkoutBuilder.getWorkoutById(workoutId);
    if (!w) return;
    startActiveWorkoutSession(w);
  };

  window.duplicateCustomWorkout = function (workoutId) {
    UniFitWorkoutBuilder.duplicateWorkout(workoutId);
    showUniFitToast("Treino duplicado!", "green");
    renderWorkoutBuilderScreen();
  };

  window.deleteCustomWorkout = function (workoutId) {
    UniFitWorkoutBuilder.deleteWorkout(workoutId);
    showUniFitToast("Treino removido.", "green");
    renderWorkoutBuilderScreen();
  };

  // ==========================================================================
  // MODAL DE ADIÇÃO DE EXERCÍCIO AO MONTADOR
  // ==========================================================================
  window.openAddExerciseModal = function () {
    renderAddExerciseModalList();
    openModal("add-exercise-modal");
  };

  function renderAddExerciseModalList() {
    const query = (document.getElementById("add-ex-search-input")?.value || "").toLowerCase().trim();
    const container = document.getElementById("add-ex-list-container");
    if (!container) return;

    let list = window.EXERCISES_DATABASE || [];
    if (query) {
      list = list.filter(e => e.name.toLowerCase().includes(query) || e.category.toLowerCase().includes(query));
    }

    container.innerHTML = list.map(ex => `
      <div style="display: flex; justify-content: space-between; align-items: center; padding: 0.75rem 1rem; background: rgba(30,41,59,0.5); border-radius: 8px; border: 1px solid var(--border-color);">
        <div>
          <strong style="color: #FFFFFF; font-size: 0.95rem;">${ex.name}</strong>
          <div style="font-size: 0.78rem; color: #9CA3AF;">${ex.category} • ${ex.equipment} • ${ex.movementType || 'Composto'}</div>
        </div>
        <button type="button" class="btn btn-primary btn-sm" onclick="addExerciseToBuilder('${ex.id}')">
          <i class="fa-solid fa-plus"></i> Adicionar
        </button>
      </div>
    `).join("");
  }

  window.handleFilterAddExerciseModal = function () {
    renderAddExerciseModalList();
  };

  window.addExerciseToBuilder = function (exId) {
    const ex = window.EXERCISES_DATABASE ? window.EXERCISES_DATABASE.find(e => e.id === exId) : null;
    if (!ex) return;

    const volKey = document.getElementById("builder-volume")?.value || "medio";
    const volConfig = UniFitAlgorithm.SUPPORTED_VOLUMES[volKey] || UniFitAlgorithm.SUPPORTED_VOLUMES.medio;

    tempBuilderExercises.push({
      id: ex.id,
      name: ex.name,
      category: ex.category,
      sets: volConfig.baseSets,
      reps: "8-12",
      suggestedWeightKg: 20,
      restSeconds: 60,
      equipment: ex.equipment,
      movementType: ex.movementType
    });

    renderBuilderSelectedExercisesList();
    closeModal("add-exercise-modal");
    showUniFitToast(`'${ex.name}' adicionado à ficha!`, "green");
  };

  // ==========================================================================
  // MODAL DE SUBSTITUIÇÃO INTELIGENTE (SWAP MODAL)
  // ==========================================================================
  window.openBuilderExerciseSwapModal = function (idx) {
    swapMode = "builder";
    swapExerciseTargetIndex = idx;
    const targetEx = tempBuilderExercises[idx];
    if (!targetEx) return;

    document.getElementById("swap-original-name").innerText = targetEx.name;
    renderSmartSwapCandidates(targetEx);
    openModal("exercise-swap-modal");
  };

  window.openCurrentExerciseSwapModal = function () {
    swapMode = "live";
    const currentEx = workoutSessionInstance.getCurrentExercise();
    if (!currentEx) return;

    swapExerciseTargetIndex = workoutSessionInstance.currentExerciseIndex;
    document.getElementById("swap-original-name").innerText = currentEx.name;
    renderSmartSwapCandidates(currentEx);
    openModal("exercise-swap-modal");
  };

  function renderSmartSwapCandidates(exercise) {
    const container = document.getElementById("swap-candidates-list");
    if (!container) return;

    const user = UniFitAuth.getCurrentUser() || {};
    const candidates = UniFitAlgorithm.findSmartSubstitutes(exercise, user);

    if (candidates.length === 0) {
      container.innerHTML = `<p style="color: #9CA3AF; text-align: center; padding: 2rem 0;">Nenhuma alternativa compatível identificada para suas restrições atuais.</p>`;
      return;
    }

    container.innerHTML = candidates.map(c => `
      <div class="swap-candidate-card" onclick="applySmartExerciseSwap('${c.id}')">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.4rem;">
          <strong style="color: #FFFFFF; font-size: 1.05rem;">${c.name}</strong>
          <span class="badge badge-green">${c.category}</span>
        </div>
        <div style="font-size: 0.82rem; color: #4ADE80; margin-bottom: 0.35rem;">
          <i class="fa-solid fa-lightbulb"></i> ${c.justification}
        </div>
        <div style="font-size: 0.78rem; color: #9CA3AF;">
          Equipamento: ${c.equipment} • Nível: ${c.level}
        </div>
      </div>
    `).join("");
  }

  window.applySmartExerciseSwap = function (candidateId) {
    const candidate = window.EXERCISES_DATABASE ? window.EXERCISES_DATABASE.find(e => e.id === candidateId) : null;
    if (!candidate) return;

    if (swapMode === "builder") {
      if (swapExerciseTargetIndex !== null && tempBuilderExercises[swapExerciseTargetIndex]) {
        const oldName = tempBuilderExercises[swapExerciseTargetIndex].name;
        tempBuilderExercises[swapExerciseTargetIndex] = {
          ...candidate,
          sets: tempBuilderExercises[swapExerciseTargetIndex].sets || 3,
          reps: tempBuilderExercises[swapExerciseTargetIndex].reps || "8-12",
          suggestedWeightKg: candidate.suggestedWeightKg || tempBuilderExercises[swapExerciseTargetIndex].suggestedWeightKg || 20,
          restSeconds: candidate.restSeconds || tempBuilderExercises[swapExerciseTargetIndex].restSeconds || 60
        };
        renderBuilderSelectedExercisesList();
        closeModal("exercise-swap-modal");
        showUniFitToast(`'${oldName}' substituído por '${candidate.name}'!`, "green");
      }
    } else if (swapMode === "live") {
      workoutSessionInstance.swapExercise(swapExerciseTargetIndex, candidate, candidate.justification);
      renderWorkoutPlayerScreen();
      closeModal("exercise-swap-modal");
      showUniFitToast(`Exercício ao vivo substituído com sucesso!`, "green");
    }
  };

  // ==========================================================================
  // MODO DE TREINO AO VIVO (PLAYER INTERATIVO & PAUSA)
  // ==========================================================================
  let elapsedTimerInterval = null;

  window.startTodayWorkoutSession = function () {
    const plan = window.UniFitStorage.get(UniFitAuth.STORAGE_KEYS.PLAN);
    if (!plan || !plan.daysPlan || plan.daysPlan.length === 0) {
      showUniFitToast("Nenhuma ficha encontrada. Crie uma ficha primeiro!", "yellow");
      openModal("onboarding-modal");
      return;
    }
    const dayPlan = plan.daysPlan[0];
    if (!dayPlan) return;

    startActiveWorkoutSession(dayPlan);
  };

  function startActiveWorkoutSession(workoutPlan) {
    workoutSessionInstance.startWorkout(workoutPlan);
    renderWorkoutPlayerScreen();
    showSection("workout-player-section");

    startElapsedTimerLoop();
    showUniFitToast("Treino iniciado! Registre cada série e mantenha o foco na cadência.", "green");
  }

  function startElapsedTimerLoop() {
    if (elapsedTimerInterval) clearInterval(elapsedTimerInterval);
    elapsedTimerInterval = setInterval(() => {
      const timerEl = document.getElementById("player-elapsed-timer");
      if (timerEl && workoutSessionInstance.workoutStartTime) {
        timerEl.innerText = `⏱️ ${workoutSessionInstance.getElapsedTimeFormatted()}`;
      }
    }, 1000);
  }

  window.handleTogglePauseSession = function () {
    const isPaused = workoutSessionInstance.togglePause();
    const btn = document.getElementById("btn-player-pause");
    const statusBadge = document.getElementById("player-session-status");

    if (isPaused) {
      if (btn) btn.innerHTML = `<i class="fa-solid fa-play"></i> Retomar`;
      if (statusBadge) {
        statusBadge.className = "player-status-badge status-paused";
        statusBadge.innerHTML = `<i class="fa-solid fa-pause" style="font-size:0.5rem;"></i> PAUSADO`;
      }
      showUniFitToast("Treino pausado. Respire e retome quando estiver pronto.", "yellow");
    } else {
      if (btn) btn.innerHTML = `<i class="fa-solid fa-pause"></i> Pausar`;
      if (statusBadge) {
        statusBadge.className = "player-status-badge status-running";
        statusBadge.innerHTML = `<i class="fa-solid fa-circle" style="font-size:0.5rem;"></i> EM EXECUÇÃO`;
      }
      showUniFitToast("Treino retomado!", "green");
    }
  };

  function renderWorkoutPlayerScreen() {
    const ex = workoutSessionInstance.getCurrentExercise();
    if (!ex) return;

    document.getElementById("player-ex-name").innerText = ex.name;
    document.getElementById("player-ex-category").innerText = ex.category;
    document.getElementById("player-ex-equipment").innerText = ex.equipment || "Barra / Máquina";
    document.getElementById("player-ex-equipment-tag").innerText = ex.equipment || "Geral";
    document.getElementById("player-ex-visual").innerHTML = ex.svgIllustration || "";

    // Histórico de Desempenho Anterior
    const historyInfo = workoutSessionInstance.getPreviousPerformanceForExercise(ex.id);
    const historyTextEl = document.getElementById("player-ex-history-text");
    if (historyTextEl) {
      if (historyInfo) {
        historyTextEl.innerHTML = `<span style="color:#4ADE80;">${historyInfo.weightUsed} kg</span> × ${historyInfo.repsDone} reps (${new Date(historyInfo.date).toLocaleDateString("pt-BR") || 'Anterior'})`;
      } else {
        historyTextEl.innerText = "Primeira vez realizando este exercício";
      }
    }

    const instructionsEl = document.getElementById("player-ex-instructions");
    if (instructionsEl) {
      instructionsEl.innerHTML = ex.instructions ? ex.instructions.map(inst => `<li>${inst}</li>`).join("") : "<li>Execute o movimento com forma perfeita e cadência controlada.</li>";
    }

    // Banner próximo exercício
    const nextEx = workoutSessionInstance.getNextExercise();
    const nextBanner = document.getElementById("player-next-exercise-banner");
    if (nextBanner) {
      if (nextEx) {
        document.getElementById("player-next-ex-name").innerText = nextEx.name;
        document.getElementById("player-next-ex-cat").innerText = nextEx.category;
        nextBanner.style.display = "flex";
      } else {
        nextBanner.style.display = "none";
      }
    }

    // Tabela de séries
    const tbody = document.getElementById("player-sets-tbody");
    if (tbody) {
      tbody.innerHTML = ex.loggedSets.map((s, idx) => `
        <tr class="${s.completed ? 'completed' : ''}">
          <td style="font-weight: 700;">Série ${s.setNumber}</td>
          <td>
            <input type="number" class="form-control" style="width: 85px; padding: 0.4rem; display:inline-block;" id="set-weight-${idx}" value="${s.weightKg}" step="1"> kg
          </td>
          <td>
            <input type="number" class="form-control" style="width: 75px; padding: 0.4rem; display:inline-block;" id="set-reps-${idx}" value="${s.repsDone}" min="1"> reps
          </td>
          <td>
            <button class="btn btn-sm ${s.completed ? 'btn-primary' : 'btn-secondary'}" onclick="handleToggleSet(${idx})">
              ${s.completed ? '<i class="fa-solid fa-check"></i> Concluído' : 'Concluir'}
            </button>
          </td>
        </tr>
      `).join("");
    }

    updateWorkoutProgressBar();
  }

  window.handleToggleSet = function (setIdx) {
    const exIdx = workoutSessionInstance.currentExerciseIndex;
    const weightVal = document.getElementById(`set-weight-${setIdx}`)?.value;
    const repsVal = document.getElementById(`set-reps-${setIdx}`)?.value;

    const isCompleted = workoutSessionInstance.toggleSetCompletion(exIdx, setIdx, weightVal, repsVal);

    if (isCompleted) {
      startRestTimerVisual(workoutSessionInstance.timerTotalSeconds);
    }

    renderWorkoutPlayerScreen();
  };

  function startRestTimerVisual(seconds) {
    const timerBox = document.getElementById("player-rest-timer-box");
    if (timerBox) timerBox.style.display = "flex";

    const circleProgress = document.getElementById("timer-circle-progress");
    const circumference = 2 * Math.PI * 45;

    if (circleProgress) {
      circleProgress.style.strokeDasharray = circumference;
    }

    workoutSessionInstance.startRestTimer(seconds, (remaining, total) => {
      window.updateTimerDisplayUI(remaining, total);
    }, () => {
      showUniFitToast("⚡ Tempo de descanso finalizado! Prepare a próxima série!", "green");
      if (timerBox) timerBox.style.display = "none";
    });
  }

  window.updateTimerDisplayUI = function (remaining, total) {
    const textEl = document.getElementById("timer-display-text");
    if (textEl) textEl.innerText = `${remaining}s`;
    const circleProgress = document.getElementById("timer-circle-progress");
    if (circleProgress) {
      const circumference = 2 * Math.PI * 45;
      const offset = circumference - (remaining / total) * circumference;
      circleProgress.style.strokeDashoffset = offset;
    }
  };

  window.nextExercise = function () {
    if (workoutSessionInstance.currentExerciseIndex < workoutSessionInstance.activeWorkout.exercises.length - 1) {
      workoutSessionInstance.currentExerciseIndex++;
      workoutSessionInstance.saveSessionStateToDisk();
      renderWorkoutPlayerScreen();
    }
  };

  window.prevExercise = function () {
    if (workoutSessionInstance.currentExerciseIndex > 0) {
      workoutSessionInstance.currentExerciseIndex--;
      workoutSessionInstance.saveSessionStateToDisk();
      renderWorkoutPlayerScreen();
    }
  };

  function updateWorkoutProgressBar() {
    const pct = workoutSessionInstance.calculateTotalProgress();
    const bar = document.getElementById("workout-session-progress-bar");
    if (bar) bar.style.width = `${pct}%`;
    const textEl = document.getElementById("workout-session-progress-text");
    if (textEl) textEl.innerText = `${pct}% Concluído`;
  }

  // FINALIZAÇÃO DE TREINO COM RESUMO COMPLETO
  window.finishCurrentWorkoutSession = function () {
    if (elapsedTimerInterval) clearInterval(elapsedTimerInterval);

    const result = workoutSessionInstance.finishWorkoutSession();
    if (!result) return;

    // Preenche o Modal de Resumo
    document.getElementById("summary-workout-title").innerText = result.workoutTitle;
    document.getElementById("summary-duration").innerText = `${result.durationMinutes} min`;
    document.getElementById("summary-sets").innerText = `${result.completedSetsCount} / ${result.totalSetsPlanned}`;
    document.getElementById("summary-tonnage").innerText = `${result.totalTonnageKg.toLocaleString("pt-BR")} kg`;
    document.getElementById("summary-xp").innerText = `+${result.xpEarned} XP`;

    const compEl = document.getElementById("summary-workout-comparison");
    if (compEl) {
      compEl.innerText = result.comparison ? `${result.comparison.tonnageText} • ${result.comparison.durationText}` : "Treino registrado com sucesso!";
    }

    const prsBox = document.getElementById("summary-prs-box");
    const prsList = document.getElementById("summary-prs-list");
    if (prsBox && prsList) {
      if (result.newPRs && result.newPRs.length > 0) {
        prsBox.style.display = "block";
        prsList.innerHTML = result.newPRs.map(pr => `<div>🏆 <strong>${pr.exerciseName}</strong>: ${pr.value} (Anterior: ${pr.previous})</div>`).join("");
      } else {
        prsBox.style.display = "none";
      }
    }

    openModal("workout-summary-modal");
    renderDashboard();
  };

  // Restauração de sessão ativa se houver recarregamento de página
  const restoredSession = workoutSessionInstance.restoreActiveSession();
  if (restoredSession) {
    showUniFitToast("Sessão de treino anterior restaurada exatamente de onde você parou!", "green");
  }

  // ==========================================================================
  // EVOLUÇÃO FÍSICA & DESEMPENHO
  // ==========================================================================
  let currentEvolutionDaysFilter = 30;

  function renderEvolutionSection() {
    UniFitEvolution.renderWeightChart("weightEvolutionChart", currentEvolutionDaysFilter);
    UniFitEvolution.renderVolumeChart("volumeEvolutionChart", currentEvolutionDaysFilter);

    // Popula seletor de exercícios para progressão de carga
    const historyList = window.UniFitStorage ? window.UniFitStorage.get("unifit_history", []) : [];
    const exerciseSelect = document.getElementById("progression-exercise-select");
    if (exerciseSelect) {
      const exerciseIds = new Set();
      historyList.forEach(h => {
        if (h.details) h.details.forEach(d => exerciseIds.add(d.id || d.name));
      });

      if (exerciseIds.size === 0) {
        exerciseSelect.innerHTML = `<option value="">Nenhum exercício com carga registrada</option>`;
      } else {
        exerciseSelect.innerHTML = Array.from(exerciseIds).map(id => {
          const ex = window.EXERCISES_DATABASE ? window.EXERCISES_DATABASE.find(e => e.id === id) : null;
          return `<option value="${id}">${ex ? ex.name : id}</option>`;
        }).join("");

        UniFitEvolution.renderExerciseLoadChart("exerciseLoadProgressionChart", exerciseSelect.value, currentEvolutionDaysFilter);
      }
    }

    // Renderiza Fotos de Evolução Locais
    renderEvolutionPhotosGallery();

    // Histórico de Treinos
    const historyTbody = document.getElementById("workout-history-tbody");
    if (historyTbody) {
      if (historyList.length === 0) {
        historyTbody.innerHTML = `<tr><td colspan="6" style="text-align: center; color: #9CA3AF; padding: 2rem;">Nenhuma sessão de treino concluída ainda.</td></tr>`;
      } else {
        historyTbody.innerHTML = historyList.map(h => `
          <tr>
            <td>${new Date(h.date + "T00:00:00").toLocaleDateString("pt-BR")}</td>
            <td style="font-weight:600; color:#FFFFFF;">${h.workoutTitle}</td>
            <td>${h.durationMinutes} min</td>
            <td>${h.totalTonnageKg.toLocaleString("pt-BR")} kg</td>
            <td>${h.completedSetsCount || h.exercisesCompleted || 0}</td>
            <td><span class="badge badge-green">+${h.xpEarned} XP</span></td>
          </tr>
        `).join("");
      }
    }
  }

  window.setEvolutionPeriodFilter = function (btnEl, daysCount) {
    currentEvolutionDaysFilter = daysCount;
    document.querySelectorAll(".filter-period-btn").forEach(b => b.classList.remove("active"));
    btnEl.classList.add("active");

    UniFitEvolution.renderWeightChart("weightEvolutionChart", currentEvolutionDaysFilter);
    UniFitEvolution.renderVolumeChart("volumeEvolutionChart", currentEvolutionDaysFilter);

    const exerciseSelect = document.getElementById("progression-exercise-select");
    if (exerciseSelect && exerciseSelect.value) {
      UniFitEvolution.renderExerciseLoadChart("exerciseLoadProgressionChart", exerciseSelect.value, currentEvolutionDaysFilter);
    }
  };

  window.handleExerciseProgressionSelectChange = function (exerciseId) {
    if (!exerciseId) return;
    UniFitEvolution.renderExerciseLoadChart("exerciseLoadProgressionChart", exerciseId, currentEvolutionDaysFilter);
  };

  window.handleSaveMeasurementForm = function (e) {
    e.preventDefault();
    const entry = {
      weight: document.getElementById('m-weight').value,
      arm: document.getElementById('m-arm').value,
      chest: document.getElementById('m-chest').value,
      waist: document.getElementById('m-waist').value,
      hips: document.getElementById('m-hips')?.value,
      legs: document.getElementById('m-legs')?.value,
      calves: document.getElementById('m-calves')?.value
    };

    UniFitEvolution.addMeasurement(entry);
    showUniFitToast("Medidas corporais salvas com sucesso!", "green");
    renderEvolutionSection();
    renderDashboard();
  };

  // Galeria Privada de Fotos de Evolução (armazenadas em DataURL localmente)
  function renderEvolutionPhotosGallery() {
    const container = document.getElementById("evolution-photos-container");
    if (!container) return;

    const photos = UniFitEvolution.getEvolutionPhotos();
    if (photos.length === 0) {
      container.innerHTML = `<p style="grid-column: 1 / -1; color: #9CA3AF; font-size: 0.85rem; padding: 1rem 0;">Nenhuma foto adicionada ainda. As fotos ficam salvas com segurança exclusivamente no seu navegador.</p>`;
      return;
    }

    container.innerHTML = photos.map(p => `
      <div class="evolution-photo-card">
        <img src="${p.dataUrl}" alt="${p.title}">
        <div class="evolution-photo-meta">
          <div>${new Date(p.date + "T00:00:00").toLocaleDateString("pt-BR")}</div>
          <button style="background: none; border: none; color: #EF4444; cursor: pointer; padding: 0; font-size: 0.75rem;" onclick="UniFitEvolution.deleteEvolutionPhoto('${p.id}'); renderEvolutionPhotosGallery();">
            Excluir
          </button>
        </div>
      </div>
    `).join("");
  }

  window.handleUploadEvolutionPhoto = function (e) {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      showUniFitToast("A imagem deve ter no máximo 2MB.", "red");
      return;
    }

    const reader = new FileReader();
    reader.onload = function (evt) {
      UniFitEvolution.addEvolutionPhoto(evt.target.result, "Registro Corporal");
      showUniFitToast("Foto de evolução adicionada localmente!", "green");
      renderEvolutionPhotosGallery();
    };
    reader.readAsDataURL(file);
  };

  // ==========================================================================
  // GAMIFICAÇÃO & PROGRESSO
  // ==========================================================================
  function renderProgressSection() {
    const gData = UniFitGamification.getGamificationData();
    const lvlInfo = UniFitGamification.calculateLevel(gData.xp);

    document.getElementById("gamification-level-title").innerText = `Nível ${lvlInfo.level} • ${lvlInfo.title}`;
    document.getElementById("gamification-xp-summary").innerText = `${gData.xp} XP Acumulados`;
    document.getElementById("gamification-xp-bar").style.width = `${lvlInfo.percentage}%`;

    const dailyTipEl = document.getElementById("gamification-daily-tip");
    if (dailyTipEl) {
      dailyTipEl.innerText = UniFitGamification.getDailyMotivationalTip();
    }

    // Missões Semanais
    const missions = UniFitGamification.getWeeklyMissions();
    const missionsGrid = document.getElementById("gamification-missions-grid");
    if (missionsGrid) {
      missionsGrid.innerHTML = missions.map(m => `
        <div class="glass-card" style="padding: 1.25rem; border-color: ${m.completed ? 'var(--primary-green)' : 'var(--border-color)'};">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">
            <h4 style="margin: 0; font-size: 1rem; color: #FFFFFF;">${m.title}</h4>
            <span class="badge ${m.completed ? 'badge-green' : 'badge-gray'}">${m.completed ? 'CONCLUÍDA' : `+${m.xpReward} XP`}</span>
          </div>
          <p style="color: #9CA3AF; font-size: 0.82rem; margin-bottom: 0.75rem;">${m.desc}</p>
          <div style="display: flex; justify-content: space-between; font-size: 0.75rem; color: #9CA3AF; margin-bottom: 0.25rem;">
            <span>Progresso:</span>
            <strong>${m.current} / ${m.target}</strong>
          </div>
          <div style="width: 100%; height: 6px; background: rgba(255,255,255,0.1); border-radius: 999px; overflow: hidden;">
            <div style="width: ${Math.min(100, Math.round((m.current / m.target) * 100))}%; height: 100%; background: #4ADE80;"></div>
          </div>
        </div>
      `).join("");
    }

    // Emblemas / Conquistas
    const badges = UniFitGamification.getAllBadges();
    const badgesGrid = document.getElementById("gamification-badges-grid");
    if (badgesGrid) {
      badgesGrid.innerHTML = badges.map(b => {
        const isUnlocked = gData.unlockedBadges && gData.unlockedBadges.includes(b.id);
        const unlockDate = gData.badgeUnlockDates ? gData.badgeUnlockDates[b.id] : null;
        return `
          <div class="glass-card" style="padding: 1.5rem; opacity: ${isUnlocked ? '1' : '0.45'}; border-color: ${isUnlocked ? 'var(--primary-green)' : 'var(--border-color)'}; text-align: center;">
            <div style="font-size: 2.2rem; margin-bottom: 0.5rem;">${b.icon}</div>
            <span class="badge ${isUnlocked ? 'badge-green' : 'badge-gray'}" style="font-size: 0.7rem;">${isUnlocked ? 'CONQUISTADO' : 'BLOQUEADO'}</span>
            <h4 style="margin-top: 0.5rem; font-size: 1rem; color: #FFFFFF;">${b.title}</h4>
            <p style="color: #9CA3AF; font-size: 0.8rem; margin-top: 0.25rem;">${b.desc}</p>
            ${unlockDate ? `<div style="font-size: 0.72rem; color: #4ADE80; margin-top: 0.4rem;">Desbloqueado em ${unlockDate}</div>` : ''}
          </div>
        `;
      }).join("");
    }
  }

  // ==========================================================================
  // ONBOARDING WIZARD COMPLETO (8 PASSOS)
  // ==========================================================================
  let currentStep = 1;
  const onboardingData = {
    name: "Carlos Eduardo", age: 26, gender: "Masculino", height: 178, weight: 76.5,
    experience: "Intermediário", goal: "Hipertrofia", division: "upper_lower",
    volume: "medio", daysPerWeek: 4, timePerWorkout: 60, location: "Academia",
    priorities: [], injuries: ["Nenhuma"]
  };

  window.nextStep = function (step) {
    if (step === 1) {
      onboardingData.name = document.getElementById("ob-name")?.value || "Atleta";
      onboardingData.age = parseInt(document.getElementById("ob-age")?.value) || 25;
      onboardingData.gender = document.getElementById("ob-gender")?.value || "Masculino";
      onboardingData.height = parseFloat(document.getElementById("ob-height")?.value) || 175;
      onboardingData.weight = parseFloat(document.getElementById("ob-weight")?.value) || 72;
    }

    if (step === 7) {
      renderOnboardingInjuriesCheckboxes();
    }

    document.querySelectorAll(".ob-step").forEach(el => el.style.display = "none");
    currentStep = step + 1;
    const nextEl = document.getElementById(`ob-step-${currentStep}`);
    if (nextEl) nextEl.style.display = "block";
  };

  window.prevStep = function (step) {
    document.querySelectorAll(".ob-step").forEach(el => el.style.display = "none");
    currentStep = step - 1;
    const prevEl = document.getElementById(`ob-step-${currentStep}`);
    if (prevEl) prevEl.style.display = "block";
  };

  window.selectOption = function (btnElement, key, value) {
    const parent = btnElement.parentElement;
    parent.querySelectorAll(".option-card-btn").forEach(b => b.classList.remove("selected"));
    btnElement.classList.add("selected");
    onboardingData[key] = value;
  };

  window.selectOnboardingDivision = function (cardEl, divisionKey) {
    cardEl.parentElement.querySelectorAll(".selector-card").forEach(c => c.classList.remove("selected"));
    cardEl.classList.add("selected");
    onboardingData.division = divisionKey;
  };

  window.selectOnboardingVolume = function (cardEl, volumeKey) {
    cardEl.parentElement.querySelectorAll(".selector-card").forEach(c => c.classList.remove("selected"));
    cardEl.classList.add("selected");
    onboardingData.volume = volumeKey;
  };

  window.toggleMusclePriority = function (labelEl, muscle) {
    labelEl.classList.toggle("selected");
    onboardingData.priorities = onboardingData.priorities || [];
    if (labelEl.classList.contains("selected")) {
      if (!onboardingData.priorities.includes(muscle)) onboardingData.priorities.push(muscle);
    } else {
      onboardingData.priorities = onboardingData.priorities.filter(m => m !== muscle);
    }
  };

  function renderOnboardingInjuriesCheckboxes() {
    const container = document.getElementById("ob-injuries-grid");
    if (!container) return;

    container.innerHTML = `
      <label class="injury-checkbox-card selected" onclick="toggleInjuryCheckboxUI(this, 'Nenhuma')">
        <input type="checkbox" value="Nenhuma" checked onchange="handleInjurySelectionChange()">
        <span>✅ Nenhuma Limitação</span>
      </label>
    ` + UniFitAlgorithm.SUPPORTED_INJURIES.map(inj => `
      <label class="injury-checkbox-card" onclick="toggleInjuryCheckboxUI(this, '${inj.id}')">
        <input type="checkbox" value="${inj.id}" onchange="handleInjurySelectionChange()">
        <span>${inj.icon} ${inj.label}</span>
      </label>
    `).join("");
  }

  window.toggleInjuryCheckboxUI = function (labelEl, injuryId) {
    const chk = labelEl.querySelector("input[type='checkbox']");
    if (chk) {
      if (injuryId === "Nenhuma" && chk.checked) {
        document.querySelectorAll("#ob-injuries-grid input[type='checkbox']").forEach(c => {
          if (c.value !== "Nenhuma") {
            c.checked = false;
            c.closest(".injury-checkbox-card").classList.remove("selected");
          }
        });
      } else if (chk.checked) {
        const noneChk = document.querySelector("#ob-injuries-grid input[value='Nenhuma']");
        if (noneChk) {
          noneChk.checked = false;
          noneChk.closest(".injury-checkbox-card").classList.remove("selected");
        }
      }
      labelEl.classList.toggle("selected", chk.checked);
    }
  };

  window.handleInjurySelectionChange = function () {
    const selected = [];
    document.querySelectorAll("#ob-injuries-grid input[type='checkbox']:checked").forEach(c => {
      selected.push(c.value);
    });
    onboardingData.injuries = selected.length > 0 ? selected : ["Nenhuma"];
  };

  window.submitOnboarding = function () {
    const selectedInjuries = [];
    document.querySelectorAll("#ob-injuries-grid input[type='checkbox']:checked").forEach(c => {
      selectedInjuries.push(c.value);
    });
    onboardingData.injuries = selectedInjuries.length > 0 ? selectedInjuries : ["Nenhuma"];

    UniFitAuth.register(onboardingData);
    closeModal("onboarding-modal");
    updateNavbarAuthUI();
    showUniFitToast("🎉 Treino personalizado gerado com sucesso com divisão e volume calculados!", "green");
    showSection("dashboard-section");
  };

  // ==========================================================================
  // BIBLIOTECA DE EXERCÍCIOS
  // ==========================================================================
  let activeCategoryFilter = "Todos";

  function renderExerciseBank() {
    const grid = document.getElementById("exercise-bank-grid");
    if (!grid) return;

    const query = (document.getElementById("ex-search-input")?.value || "").toLowerCase().trim();
    const equipFilter = document.getElementById("ex-equip-filter")?.value || "Todos";
    const levelFilter = document.getElementById("ex-level-filter")?.value || "Todos";

    let items = window.EXERCISES_DATABASE || [];

    if (activeCategoryFilter !== "Todos") {
      items = items.filter(ex => ex.category === activeCategoryFilter);
    }
    if (equipFilter !== "Todos") {
      items = items.filter(ex => ex.equipment === equipFilter);
    }
    if (levelFilter !== "Todos") {
      items = items.filter(ex => ex.level === levelFilter);
    }
    if (query) {
      items = items.filter(ex => ex.name.toLowerCase().includes(query) || ex.category.toLowerCase().includes(query));
    }

    grid.innerHTML = items.map(ex => `
      <div class="glass-card feature-card" onclick="openExerciseDetailModal('${ex.id}')">
        <div style="height: 130px; background: rgba(15,23,42,0.6); border-radius: 12px; display:flex; align-items:center; justify-content:center; margin-bottom: 1rem; border: 1px solid var(--border-color);">
          ${ex.svgIllustration || ''}
        </div>
        <span class="badge badge-green" style="margin-bottom: 0.5rem;">${ex.category}</span>
        <h3 style="font-size: 1.15rem; margin-bottom: 0.5rem;">${ex.name}</h3>
        <div style="font-size: 0.85rem; color: #9CA3AF;">Equipamento: ${ex.equipment} • Nível: ${ex.level}</div>
      </div>
    `).join("");
  }

  window.handleExerciseSearchFilter = function () {
    renderExerciseBank();
  };

  window.filterExerciseCategory = function (btnElement, catName) {
    activeCategoryFilter = catName;
    document.querySelectorAll(".cat-filter-btn").forEach(b => b.classList.remove("btn-primary"));
    document.querySelectorAll(".cat-filter-btn").forEach(b => b.classList.add("btn-secondary"));
    btnElement.classList.remove("btn-secondary");
    btnElement.classList.add("btn-primary");
    renderExerciseBank();
  };

  window.openExerciseDetailModal = function (exId) {
    const ex = window.EXERCISES_DATABASE ? window.EXERCISES_DATABASE.find(e => e.id === exId) : null;
    if (!ex) return;

    document.getElementById("ex-modal-title").innerText = ex.name;
    document.getElementById("ex-modal-category").innerText = ex.category;
    document.getElementById("ex-modal-visual").innerHTML = ex.svgIllustration || "";
    document.getElementById("ex-modal-breathing").innerText = ex.breathing || "Respiração constante durante a execução.";

    document.getElementById("ex-modal-instructions").innerHTML = ex.instructions ? ex.instructions.map(i => `<li>${i}</li>`).join("") : "";
    document.getElementById("ex-modal-mistakes").innerHTML = ex.commonMistakes ? ex.commonMistakes.map(m => `<li>${m}</li>`).join("") : "";

    const altsContainer = document.getElementById("ex-modal-alternatives-list");
    if (altsContainer) {
      if (ex.alternatives && ex.alternatives.length > 0) {
        altsContainer.innerHTML = ex.alternatives.map(alt => `
          <button class="btn btn-secondary btn-sm" onclick="openExerciseDetailModal('${alt.id}')">🔄 ${alt.name}</button>
        `).join("");
      } else {
        altsContainer.innerHTML = "<span style='font-size:0.85rem; color:#9CA3AF;'>Sem alternativas diretas cadastradas.</span>";
      }
    }

    openModal("exercise-detail-modal");
  };

  // ==========================================================================
  // PERFIL DO USUÁRIO & LIMITAÇÕES
  // ==========================================================================
  function renderProfileSection() {
    const user = UniFitAuth.getCurrentUser();
    if (!user) return;

    document.getElementById("profile-name").value = user.name || "";
    document.getElementById("profile-age").value = user.age || 26;
    document.getElementById("profile-gender").value = user.gender || "Masculino";
    document.getElementById("profile-height").value = user.height || 178;
    document.getElementById("profile-weight").value = user.weight || 76.5;
    document.getElementById("profile-goal").value = user.goal || "Hipertrofia";
    document.getElementById("profile-exp").value = user.experience || "Intermediário";

    const sub = UniFitSubscription.getCurrentSubscription();
    document.getElementById("profile-plan-name").innerText = `${sub.planName} ${sub.isDemo ? '(Demonstração)' : ''}`;

    // Checkboxes de Limitações Articulares
    const container = document.getElementById("profile-injuries-checkboxes");
    if (container) {
      const activeInjuries = user.injuries || ["Nenhuma"];
      container.innerHTML = `
        <label class="injury-checkbox-card ${activeInjuries.includes('Nenhuma') ? 'selected' : ''}">
          <input type="checkbox" value="Nenhuma" ${activeInjuries.includes('Nenhuma') ? 'checked' : ''} onchange="handleProfileInjuryToggle(this)">
          <span>✅ Nenhuma Limitação</span>
        </label>
      ` + UniFitAlgorithm.SUPPORTED_INJURIES.map(inj => {
        const isChecked = activeInjuries.includes(inj.id);
        return `
          <label class="injury-checkbox-card ${isChecked ? 'selected' : ''}">
            <input type="checkbox" value="${inj.id}" ${isChecked ? 'checked' : ''} onchange="handleProfileInjuryToggle(this)">
            <span>${inj.icon} ${inj.label}</span>
          </label>
        `;
      }).join("");
    }
  }

  window.handleProfileInjuryToggle = function (chkEl) {
    const parentLabel = chkEl.closest(".injury-checkbox-card");
    if (chkEl.value === "Nenhuma" && chkEl.checked) {
      document.querySelectorAll("#profile-injuries-checkboxes input[type='checkbox']").forEach(c => {
        if (c.value !== "Nenhuma") {
          c.checked = false;
          c.closest(".injury-checkbox-card").classList.remove("selected");
        }
      });
    } else if (chkEl.checked) {
      const noneChk = document.querySelector("#profile-injuries-checkboxes input[value='Nenhuma']");
      if (noneChk) {
        noneChk.checked = false;
        noneChk.closest(".injury-checkbox-card").classList.remove("selected");
      }
    }
    parentLabel.classList.toggle("selected", chkEl.checked);
  };

  window.handleSaveProfileInjuries = function () {
    const selected = [];
    document.querySelectorAll("#profile-injuries-checkboxes input[type='checkbox']:checked").forEach(c => {
      selected.push(c.value);
    });

    const user = UniFitAuth.getCurrentUser();
    user.injuries = selected.length > 0 ? selected : ["Nenhuma"];
    UniFitAuth.updateUserProfile(user);

    showUniFitToast("Limitações salvas! Ficha regenerada com proteção biomecânica.", "green");
    renderDashboard();
  };

  window.handleUpdateProfileForm = function (e) {
    e.preventDefault();
    const updated = {
      name: document.getElementById("profile-name").value,
      age: parseInt(document.getElementById("profile-age").value) || 26,
      gender: document.getElementById("profile-gender").value,
      height: parseFloat(document.getElementById("profile-height").value) || 178,
      weight: parseFloat(document.getElementById("profile-weight").value) || 76.5,
      goal: document.getElementById("profile-goal").value,
      experience: document.getElementById("profile-exp").value
    };

    UniFitAuth.updateUserProfile(updated);
    showUniFitToast("Perfil atualizado com sucesso!", "green");
    renderDashboard();
  };

  // ==========================================================================
  // ASSINATURA & CHECKOUT (MODO DEMONSTRAÇÃO TRANSPARENTE)
  // ==========================================================================
  let selectedPlanCheckout = "pro_elite";

  window.openCheckoutModal = function (planId) {
    selectedPlanCheckout = planId;
    const checkoutData = UniFitSubscription.initiateCheckout(planId, "Pix");

    document.getElementById("checkout-pix-qr").src = checkoutData.qrCodeUrl;
    document.getElementById("checkout-pix-code").innerText = checkoutData.pixPayload;

    openModal("checkout-modal");
  };

  window.selectPaymentMethod = function (method) {
    const pixBtn = document.getElementById("btn-pay-pix");
    const cardBtn = document.getElementById("btn-pay-card");
    const pixBox = document.getElementById("checkout-pix-container");
    const cardBox = document.getElementById("checkout-card-container");

    if (method === "Pix") {
      pixBtn.className = "btn btn-primary";
      cardBtn.className = "btn btn-secondary";
      pixBox.style.display = "block";
      cardBox.style.display = "none";
    } else {
      pixBtn.className = "btn btn-secondary";
      cardBtn.className = "btn btn-primary";
      pixBox.style.display = "none";
      cardBox.style.display = "block";
    }
  };

  window.copyPixCodeToClipboard = function () {
    const code = document.getElementById("checkout-pix-code").innerText;
    navigator.clipboard.writeText(code).then(() => {
      showUniFitToast("Código Pix Copia e Cola (Simulado) copiado!", "green");
    });
  };

  window.confirmPaymentCheckout = function (method = "Pix") {
    UniFitSubscription.confirmSubscriptionDemo(selectedPlanCheckout, method);
    closeModal("checkout-modal");
    showUniFitToast("🎉 Ativação em Modo Demonstração concluída com sucesso!", "green");
    renderProfileSection();
  };

  // ==========================================================================
  // AUTH MODAL SUBMIT
  // ==========================================================================
  window.handleAuthSubmit = function (e) {
    e.preventDefault();
    const email = document.getElementById("auth-email").value;
    const pass = document.getElementById("auth-password").value;

    try {
      UniFitAuth.login(email, pass);
      closeModal("auth-modal");
      updateNavbarAuthUI();
      showUniFitToast("Login realizado com sucesso!", "green");
      showSection("dashboard-section");
    } catch (err) {
      showUniFitToast(err.message, "red");
    }
  };

  // ==========================================================================
  // PAINEL ADMINISTRATIVO
  // ==========================================================================
  window.switchAdminTab = function (tabName) {
    document.querySelectorAll(".admin-tab-btn").forEach(b => b.classList.remove("active"));
    document.querySelectorAll(".admin-tab-content").forEach(c => c.classList.remove("active"));

    const btn = document.querySelector(`.admin-tab-btn[onclick*='${tabName}']`);
    const content = document.getElementById(`admin-tab-${tabName}`);

    if (btn) btn.classList.add("active");
    if (content) content.classList.add("active");
  };

  function renderAdminPanel() {
    const metrics = UniFitAdmin.getAdminMetrics();
    document.getElementById("admin-stat-users").innerText = metrics.totalUsers.toLocaleString("pt-BR");
    document.getElementById("admin-stat-active").innerText = metrics.activeWorkoutsToday.toLocaleString("pt-BR");
    document.getElementById("admin-stat-revenue").innerText = metrics.mrrRevenue;

    const users = UniFitAdmin.getMockUsers();
    const tbody = document.getElementById("admin-users-tbody");
    if (tbody) {
      tbody.innerHTML = users.map(u => `
        <tr>
          <td style="font-weight:600; color:#FFFFFF;">${u.name}</td>
          <td>${u.email}</td>
          <td><span class="badge badge-green">${u.plan}</span></td>
          <td><span class="badge ${u.status === 'Ativo' ? 'badge-green' : 'badge-gray'}">${u.status}</span></td>
          <td>
            <button class="btn btn-secondary btn-sm" onclick="handleToggleAdminUserStatus('${u.id}')">Alternar Status</button>
          </td>
        </tr>
      `).join("");
    }

    const exTbody = document.getElementById("admin-exercises-tbody");
    if (exTbody) {
      exTbody.innerHTML = (window.EXERCISES_DATABASE || []).map(ex => `
        <tr>
          <td style="font-weight:600; color:#FFFFFF;">${ex.name}</td>
          <td><span class="badge badge-green">${ex.category}</span></td>
          <td>${ex.equipment}</td>
          <td>${ex.level}</td>
        </tr>
      `).join("");
    }
  }

  window.handleToggleAdminUserStatus = function (userId) {
    UniFitAdmin.toggleUserStatus(userId);
    showUniFitToast("Status do usuário atualizado.", "green");
    renderAdminPanel();
  };

  // ==========================================================================
  // ASSISTENTE FITNESS
  // ==========================================================================
  window.toggleAIChatWindow = function () {
    const chatWin = document.getElementById("ai-chat-window");
    if (chatWin) chatWin.classList.toggle("active");
  };

  window.sendAIChatMessage = function () {
    const input = document.getElementById("ai-chat-input");
    if (!input || !input.value.trim()) return;

    const userText = input.value.trim();
    input.value = "";

    const msgContainer = document.getElementById("ai-chat-messages-container");
    if (msgContainer) {
      msgContainer.innerHTML += `
        <div class="chat-bubble chat-bubble-user">${userText}</div>
      `;

      const aiReply = UniFitAIAssistant.getResponse(userText);

      setTimeout(() => {
        msgContainer.innerHTML += `
          <div class="chat-bubble chat-bubble-ai">${aiReply.replace(/\n/g, "<br/>").replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")}</div>
        `;
        msgContainer.scrollTop = msgContainer.scrollHeight;
      }, 350);
    }
  };

  window.sendQuickAIQuery = function (queryText) {
    const input = document.getElementById("ai-chat-input");
    if (input) {
      input.value = queryText;
      sendAIChatMessage();
    }
  };

  // 4. Inicializar seção padrão: se autenticado, entra direto no Dashboard!
  updateNavbarAuthUI();
  if (UniFitAuth.isAuthenticated()) {
    showSection("dashboard-section");
  } else {
    showSection("landing-section");
  }
});
