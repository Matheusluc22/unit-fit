/* ==========================================================================
   UNIFIT MAIN APPLICATION CONTROLLER & ROUTER v5.2
   Controlador completo integrado com isolamento por conta, proteção de rotas,
   gerador com 9 divisões, montador personalizado, player ao vivo com pausa/retomada,
   evolução com comparação de períodos, gamificação, notificações, LGPD e Admin CRUD.
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  // 1. Inicializar catálogo persistente e contas demonstrativas opcionais (sem auto-login)
  if (window.UniFitExerciseService) {
    window.UniFitExerciseService.initCatalog();
  }
  UniFitAuth.initDemoUserIfEmpty();

  // Atualiza contador real de exercícios na landing page
  const statExEl = document.getElementById("landing-stat-exercises");
  if (statExEl && window.EXERCISES_DATABASE) {
    statExEl.innerText = `${window.EXERCISES_DATABASE.length}`;
  }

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

  // 3. Sistema de Roteamento entre Seções (Desktop + Mobile) com Route Guard Estrito
  const PROTECTED_SECTIONS = [
    "dashboard-section",
    "workout-player-section",
    "workout-builder-section",
    "evolution-section",
    "progress-section",
    "profile-section",
    "admin-section"
  ];

  window.showSection = function (sectionId) {
    if (PROTECTED_SECTIONS.includes(sectionId) && (!window.UniFitAuth || !window.UniFitAuth.isAuthenticated())) {
      showUniFitToast("Acesso restrito. Faça login para acessar seus treinos e dados.", "yellow");
      setTimeout(() => {
        window.location.href = `login.html?redirect=index.html%23${sectionId}`;
      }, 350);
      return;
    }

    if (sectionId === "admin-section" && (!window.UniFitAdmin || !window.UniFitAdmin.isAdminAuthorized())) {
      showUniFitToast("Acesso negado: área restrita a administradores.", "red");
      return;
    }

    const sections = document.querySelectorAll(".app-section");
    sections.forEach(s => s.classList.remove("active"));

    const target = document.getElementById(sectionId);
    if (target) {
      target.classList.add("active");
      window.scrollTo({ top: 0, behavior: "smooth" });

      document.querySelectorAll(".nav-link").forEach(link => {
        if (link.getAttribute("onclick") && link.getAttribute("onclick").includes(sectionId)) {
          link.classList.add("active");
        } else {
          link.classList.remove("active");
        }
      });

      document.querySelectorAll(".mobile-nav-item").forEach(item => {
        if (item.getAttribute("onclick") && item.getAttribute("onclick").includes(sectionId)) {
          item.classList.add("active");
        } else {
          item.classList.remove("active");
        }
      });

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
      if (sectionId === "workout-player-section") {
        if (!workoutSessionInstance.activeWorkout || !workoutSessionInstance.getCurrentExercise()) {
          workoutSessionInstance.restoreActiveSession();
        }
        if (!workoutSessionInstance.activeWorkout || !workoutSessionInstance.getCurrentExercise()) {
          const plan = window.UniFitStorage ? window.UniFitStorage.get(UniFitAuth.STORAGE_KEYS.PLAN) : null;
          if (plan && Array.isArray(plan.daysPlan) && plan.daysPlan.length > 0) {
            const dayPlan = plan.daysPlan[selectedDashboardDayIndex] || plan.daysPlan[0];
            if (dayPlan && Array.isArray(dayPlan.exercises) && dayPlan.exercises.length > 0) {
              workoutSessionInstance.startWorkout(dayPlan);
            }
          }
        }
        if (workoutSessionInstance.activeWorkout && workoutSessionInstance.getCurrentExercise()) {
          renderWorkoutPlayerScreen();
          syncPauseButtonUI();
          startElapsedTimerLoop();
        } else {
          showUniFitToast("Inicie um treino pela sua ficha no Dashboard ou Montador.", "yellow");
          showSection("dashboard-section");
          return;
        }
      }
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

  window.handleUniFitLogout = function () {
    if (confirm("Deseja realmente sair da sua conta?")) {
      window.UniFitAuth.logout();
    }
  };

  window.updateNavbarAuthUI = function () {
    const navActions = document.querySelector(".nav-actions");
    const adminNavLink = document.querySelector(".nav-link[onclick*='admin-section']")?.parentElement;

    const user = UniFitAuth.getCurrentUser();
    const isAuth = UniFitAuth.isAuthenticated();

    if (adminNavLink) {
      adminNavLink.style.display = (isAuth && user && user.role === "admin") ? "" : "none";
    }

    if (!navActions) return;

    if (user && isAuth) {
      navActions.innerHTML = `
        <button class="btn btn-secondary btn-sm" onclick="showSection('profile-section')">
          <i class="fa-solid fa-circle-user"></i> Olá, ${user.name.split(" ")[0]}
        </button>
        <button class="btn btn-primary btn-sm" onclick="showSection('dashboard-section')">
          <i class="fa-solid fa-gauge-high"></i> Dashboard
        </button>
        <button class="btn btn-secondary btn-sm" onclick="handleUniFitLogout()" title="Sair da Conta" style="color: #EF4444; padding: 0.45rem 0.75rem;">
          <i class="fa-solid fa-arrow-right-from-bracket"></i>
        </button>
      `;
    } else {
      navActions.innerHTML = `
        <a href="login.html" class="btn btn-secondary btn-sm">
          <i class="fa-solid fa-user"></i> Entrar
        </a>
        <a href="register.html" class="btn btn-outline-green btn-sm">
          <i class="fa-solid fa-user-plus"></i> Criar Conta
        </a>
        <button class="btn btn-primary btn-sm" onclick="openModal('onboarding-modal')">
          <i class="fa-solid fa-bolt"></i> Criar Ficha IA
        </button>
      `;
    }
  };

  // Modals Open / Close
  window.openModal = function (modalId) {
    if (modalId === "onboarding-modal") {
      prepareOnboardingModalUI();
    }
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
  let selectedDashboardDayIndex = 0;
  let selectedDashboardSelectionKey = "ai:0";

  function resolveSelectedDashboardWorkout() {
    const plan = window.UniFitStorage.get(UniFitAuth.STORAGE_KEYS.PLAN);
    const customList = window.UniFitWorkoutBuilder ? UniFitWorkoutBuilder.getCustomWorkouts() : [];

    if (typeof selectedDashboardSelectionKey === "string" && selectedDashboardSelectionKey.startsWith("custom:")) {
      const cId = selectedDashboardSelectionKey.replace("custom:", "");
      const customW = customList.find(w => w.id === cId);
      if (customW) {
        return {
          key: selectedDashboardSelectionKey,
          workout: {
            ...customW,
            dayName: "Personalizado",
            estimatedMinutes: customW.estimatedMinutes || (window.UniFitAlgorithm ? UniFitAlgorithm.estimateWorkoutDuration(customW.exercises) : 45)
          },
          nextWorkout: (plan && Array.isArray(plan.daysPlan) && plan.daysPlan[0]) || null,
          splitLabel: `${customW.division ? customW.division.toUpperCase() : 'Personalizada'} (${customW.objective || 'Livre'})`
        };
      }
    }

    if (plan && Array.isArray(plan.daysPlan) && plan.daysPlan.length > 0) {
      if (selectedDashboardDayIndex >= plan.daysPlan.length) selectedDashboardDayIndex = 0;
      const w = plan.daysPlan[selectedDashboardDayIndex];
      const nextIdx = (selectedDashboardDayIndex + 1) % plan.daysPlan.length;
      return {
        key: `ai:${selectedDashboardDayIndex}`,
        workout: w,
        nextWorkout: plan.daysPlan[nextIdx],
        splitLabel: plan.splitName || "Personalizada"
      };
    }

    return null;
  }

  window.handleDashboardDaySelect = function (selectionVal) {
    const val = String(selectionVal || "0");
    if (val.startsWith("custom:")) {
      selectedDashboardSelectionKey = val;
    } else if (val.startsWith("ai:")) {
      selectedDashboardDayIndex = parseInt(val.replace("ai:", "")) || 0;
      selectedDashboardSelectionKey = `ai:${selectedDashboardDayIndex}`;
    } else {
      selectedDashboardDayIndex = parseInt(val) || 0;
      selectedDashboardSelectionKey = `ai:${selectedDashboardDayIndex}`;
    }
    renderDashboard();
  };

  window.handleRegenerateUserPlan = function () {
    const user = UniFitAuth.getCurrentUser();
    if (!user) return;
    UniFitAuth.updateUserProfile(user);
    selectedDashboardDayIndex = 0;
    showUniFitToast("Ficha de treino recalculada com sucesso!", "green");
    renderDashboard();
  };

  window.handleExportTodayWorkoutPDF = function () {
    const plan = window.UniFitStorage.get(UniFitAuth.STORAGE_KEYS.PLAN);
    if (!plan || !plan.daysPlan || plan.daysPlan.length === 0) {
      showUniFitToast("Nenhuma ficha disponível para exportar.", "yellow");
      return;
    }
    const day = plan.daysPlan[selectedDashboardDayIndex] || plan.daysPlan[0];
    UniFitPrivacyService.exportWorkoutToPDF(day);
  };

  window.handleMarkAllNotificationsRead = function () {
    UniFitNotificationManager.markAllAsRead();
    renderDashboardNotifications();
  };

  window.markSingleNotificationRead = function (notifId) {
    UniFitNotificationManager.markAsRead(notifId);
    renderDashboardNotifications();
  };

  function renderDashboardNotifications() {
    const listEl = document.getElementById("dash-notifications-list");
    const badgeEl = document.getElementById("dash-notif-unread-badge");
    if (!listEl) return;

    const notifications = UniFitNotificationManager.getNotifications();
    const unread = UniFitNotificationManager.getUnreadCount();
    if (badgeEl) badgeEl.innerText = `${unread} não lidas`;

    if (notifications.length === 0) {
      listEl.innerHTML = `<p style="color:#9CA3AF; font-size:0.85rem; margin:0;">Nenhuma notificação recente.</p>`;
      return;
    }

    listEl.innerHTML = notifications.slice(0, 10).map(n => `
      <div class="notification-item ${n.read ? '' : 'unread'}" onclick="markSingleNotificationRead('${n.id}')">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:0.5rem; margin-bottom:0.2rem;">
          <strong style="color:#FFFFFF; font-size:0.86rem;">${n.read ? '' : '🟢 '}${n.title}</strong>
          <span style="font-size:0.72rem; color:#9CA3AF;">${n.date}</span>
        </div>
        <div style="font-size:0.8rem; color:#D1D5DB;">${n.message}</div>
      </div>
    `).join("");
  }

  function renderDashboard() {
    const user = UniFitAuth.getCurrentUser();
    if (!user) return;

    // Banner de sessão salva interrompida
    const resumeBanner = document.getElementById("dash-resume-session-banner");
    if (resumeBanner) {
      const hasSaved = workoutSessionInstance.hasActiveSessionSaved();
      resumeBanner.style.display = hasSaved ? "block" : "none";
      if (hasSaved && workoutSessionInstance.activeWorkout) {
        const desc = document.getElementById("dash-resume-session-desc");
        if (desc) {
          desc.innerText = `Treino salvo: ${workoutSessionInstance.activeWorkout.title || workoutSessionInstance.activeWorkout.dayName} (${workoutSessionInstance.calculateTotalProgress()}% concluído).`;
        }
      }
    }

    document.getElementById("dash-user-name").innerText = user.name.split(" ")[0];
    document.getElementById("dash-goal-text").innerText = user.goal;

    const historyList = window.UniFitStorage ? window.UniFitStorage.get("unifit_history", []) : [];

    const newUserBanner = document.getElementById("dash-new-user-banner");
    if (newUserBanner) {
      newUserBanner.style.display = historyList.length === 0 ? "block" : "none";
    }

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

    const totalTonnage = historyList.reduce((acc, h) => acc + (h.totalTonnageKg || 0), 0);
    const tonnageEl = document.getElementById("dash-total-tonnage");
    if (tonnageEl) tonnageEl.innerText = `${totalTonnage.toLocaleString("pt-BR")} kg`;

    const streakDays = UniFitGamification.recalculateStreaks();
    const streakEl = document.getElementById("dash-streak");
    if (streakEl) streakEl.innerText = `🔥 ${streakDays} Dias`;

    const injCountEl = document.getElementById("dash-injuries-count");
    if (injCountEl) {
      if (user.injuries && !user.injuries.includes("Nenhuma")) {
        injCountEl.innerText = `${user.injuries.length} Cautelas Ativas`;
      } else {
        injCountEl.innerText = "Sem Limitações";
      }
    }

    const gData = UniFitGamification.getGamificationData();
    const lvlInfo = UniFitGamification.calculateLevel(gData.xp);

    document.getElementById("dash-level-title").innerText = `Nível ${lvlInfo.level} • ${lvlInfo.title}`;
    document.getElementById("dash-xp-badge").innerText = `+${lvlInfo.nextLevelXp - lvlInfo.currentLevelXp} XP para Nível ${lvlInfo.level + 1}`;
    const xpBar = document.getElementById("dash-xp-progress");
    if (xpBar) xpBar.style.width = `${lvlInfo.percentage}%`;

    // Card do Treino de Hoje + Seletor de Sessão (IA + Personalizados) + Próximo Treino
    const plan = window.UniFitStorage.get(UniFitAuth.STORAGE_KEYS.PLAN);
    const customWorkoutsList = window.UniFitWorkoutBuilder ? UniFitWorkoutBuilder.getCustomWorkouts() : [];
    const resolvedDash = resolveSelectedDashboardWorkout();

    const daySelector = document.getElementById("dash-day-selector");
    if (daySelector) {
      let optsHtml = "";
      if (plan && Array.isArray(plan.daysPlan) && plan.daysPlan.length > 0) {
        optsHtml += `<optgroup label="🤖 Treino Gerado pela IA">` + plan.daysPlan.map((d, idx) =>
          `<option value="ai:${idx}" ${resolvedDash?.key === `ai:${idx}` ? 'selected' : ''}>${d.dayName}: ${d.title}</option>`
        ).join("") + `</optgroup>`;
      }
      if (customWorkoutsList.length > 0) {
        optsHtml += `<optgroup label="🛠️ Meus Treinos Escolhidos">` + customWorkoutsList.map(w =>
          `<option value="custom:${w.id}" ${resolvedDash?.key === `custom:${w.id}` ? 'selected' : ''}>${w.title}</option>`
        ).join("") + `</optgroup>`;
      }
      daySelector.innerHTML = optsHtml;
    }

    if (resolvedDash && resolvedDash.workout) {
      const todayWorkout = resolvedDash.workout;
      const nextWorkout = resolvedDash.nextWorkout;

      const nextBadge = document.getElementById("next-workout-badge");
      if (nextBadge && nextWorkout) {
        nextBadge.innerText = `Próximo: ${nextWorkout.dayName || 'Treino'} — ${(nextWorkout.title || '').split("(")[0].trim()}`;
      }

      if (todayWorkout) {
        document.getElementById("today-workout-title").innerText = todayWorkout.title || todayWorkout.dayName;
        document.getElementById("today-ex-count").innerText = `${todayWorkout.exercises.length} Exercícios`;
        document.getElementById("today-est-time").innerText = `${todayWorkout.estimatedMinutes || 45} Min`;

        const muscleCategories = [...new Set(todayWorkout.exercises.map(e => e.category))].join(", ");
        document.getElementById("today-muscles").innerText = muscleCategories || "Geral";
        document.getElementById("today-split-name").innerText = resolvedDash.splitLabel || "Personalizada";

        const listContainer = document.getElementById("today-workout-exercises-list");
        if (listContainer) {
          listContainer.innerHTML = todayWorkout.exercises.map((ex, exIdx) => {
            const prev = window.workoutSessionInstance ? workoutSessionInstance.getPreviousPerformanceForExercise(ex.id) : null;
            const loadSuffix = (prev?.loadMode || WorkoutSessionManager?.detectDefaultLoadMode?.(ex)) === "per_dumbbell" ? "/halter" : "";
            const refBadge = prev
              ? `<strong style="color:#4ADE80;">Última: ${prev.weightUsed} kg${loadSuffix}</strong>`
              : `<strong style="color:#4ADE80;">Sugerida: ${ex.suggestedWeightKg || 0} kg${loadSuffix}</strong>`;
            return `
            <div style="display: flex; align-items: center; justify-content: space-between; padding: 0.85rem 1rem; background: rgba(30, 41, 59, 0.5); border-radius: 10px; margin-bottom: 0.6rem; border: 1px solid var(--border-color); flex-wrap: wrap; gap: 0.5rem;">
              <div>
                <div style="font-weight: 600; color: #FFFFFF; font-size: 0.98rem;">${ex.name}</div>
                <div style="font-size: 0.82rem; color: #9CA3AF;">${ex.sets} Séries × ${ex.reps} reps | ${refBadge} | Descanso: ${ex.restSeconds || 60}s</div>
              </div>
              <div style="display:flex; align-items:center; gap:0.45rem;">
                <span class="badge badge-green">${ex.category}</span>
                <button type="button" class="btn btn-secondary btn-sm" style="padding:0.25rem 0.6rem; font-size:0.75rem;" onclick="startTodayWorkoutSession(${exIdx})" title="Iniciar treino direto neste exercício">
                  <i class="fa-solid fa-play"></i>
                </button>
              </div>
            </div>`;
          }).join("");
        }

        const progBox = document.getElementById("dash-progression-suggestions");
        if (progBox && window.UniFitAlgorithm && UniFitAlgorithm.analyzeProgressionForExercise) {
          const targets = todayWorkout.exercises.slice(0, 3);
          const insights = targets.map(ex => ({
            ex,
            analysis: UniFitAlgorithm.analyzeProgressionForExercise(ex.id, historyList, user)
          }));
          progBox.innerHTML = insights.map(({ ex, analysis }) => `
            <div style="padding: 0.7rem 0.9rem; background: rgba(15,23,42,0.55); border-radius: 10px; border: 1px solid var(--border-color);">
              <div style="display: flex; justify-content: space-between; align-items: center; gap: 0.5rem; margin-bottom: 0.25rem; flex-wrap: wrap;">
                <strong style="color:#FFFFFF; font-size:0.88rem;">${ex.name}</strong>
                <span class="badge ${analysis.badgeClass || 'badge-gray'}" style="font-size:0.7rem;">${analysis.badgeLabel}</span>
              </div>
              <div style="font-size:0.78rem; color:#9CA3AF; line-height:1.4;">${analysis.recommendationReason}</div>
            </div>
          `).join("");
        }

        const justBox = document.getElementById("dash-plan-justification");
        if (justBox && plan) {
          const items = plan.organizationJustification || plan.observations || [];
          justBox.innerHTML = `
            <strong style="color:#4ADE80; display:block; margin-bottom:0.35rem;"><i class="fa-solid fa-circle-info"></i> Justificativa Técnica da Organização:</strong>
            <ul style="margin:0; padding-left:1.25rem; line-height:1.5;">
              ${items.map(i => `<li>${i}</li>`).join("")}
            </ul>
            <div style="margin-top:0.5rem; font-size:0.78rem; color:#FBBF24;">${plan.medicalDisclaimer || ""}</div>
          `;
        }
      }
    }

    // Último Treino Concluído
    if (historyList.length > 0) {
      const last = historyList[0];
      document.getElementById("dash-last-date").innerText = new Date(last.date + "T00:00:00").toLocaleDateString("pt-BR", { day: "numeric", month: "short", year: "numeric" });
      document.getElementById("dash-last-title").innerText = last.workoutTitle;
      document.getElementById("dash-last-duration").innerText = `⏱️ ${last.durationMinutes} min`;
      document.getElementById("dash-last-tonnage").innerText = `🏋️ ${(last.totalTonnageKg || 0).toLocaleString("pt-BR")} kg`;
      document.getElementById("dash-last-xp").innerText = `+${last.xpEarned} XP`;
    } else {
      document.getElementById("dash-last-date").innerText = "-";
      document.getElementById("dash-last-title").innerText = "Nenhum treino concluído ainda";
      document.getElementById("dash-last-duration").innerText = "⏱️ 0 min";
      document.getElementById("dash-last-tonnage").innerText = "🏋️ 0 kg";
      document.getElementById("dash-last-xp").innerText = "+0 XP";
    }

    // Recordes Pessoais Recentes (PRs Reais)
    const prs = window.UniFitStorage ? window.UniFitStorage.get("unifit_personal_records", {}) : {};
    const prContainer = document.getElementById("dash-prs-list");
    if (prContainer) {
      const prEntries = Object.entries(prs);
      if (prEntries.length === 0) {
        prContainer.innerHTML = `<span style="font-size: 0.85rem; color: #9CA3AF;">Nenhum recorde registrado ainda. Conclua uma série com carga para registrar seu primeiro PR!</span>`;
      } else {
        prContainer.innerHTML = prEntries.slice(0, 4).map(([exId, pr]) => {
          const ex = window.UniFitExerciseService ? window.UniFitExerciseService.getById(exId) : null;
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

    renderDashboardNotifications();
  }

  // ==========================================================================
  // MONTADOR DE TREINOS PERSONALIZADOS
  // ==========================================================================
  let tempBuilderExercises = [];
  let swapExerciseTargetIndex = null;
  let swapMode = "builder";

  function renderWorkoutBuilderScreen() {
    const customList = UniFitWorkoutBuilder.getCustomWorkouts();
    const container = document.getElementById("custom-workouts-list");
    if (container) {
      if (customList.length === 0) {
        container.innerHTML = `<p style="color: #9CA3AF; font-size: 0.9rem;">Nenhum treino personalizado salvo ainda. Configure os exercícios ao lado e clique em Salvar.</p>`;
      } else {
        container.innerHTML = customList.map(w => {
          const divInfo = UniFitAlgorithm.SUPPORTED_DIVISIONS[w.division] || { name: w.division || "Personalizada" };
          const volInfo = UniFitAlgorithm.SUPPORTED_VOLUMES[w.volume] || { label: "Médio" };
          return `
            <div class="glass-card" style="padding: 1.25rem;">
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.75rem; flex-wrap: wrap; gap: 0.5rem;">
                <div>
                  <div style="display: flex; gap: 0.4rem; margin-bottom: 0.25rem; flex-wrap: wrap;">
                    <span class="badge badge-green">${divInfo.name || 'Personalizada'}</span>
                    <span class="badge badge-gray">${volInfo.label || 'Médio'}</span>
                    <span class="badge badge-gray">${w.objective || 'Hipertrofia'}</span>
                  </div>
                  <h4 style="font-size: 1.1rem; margin: 0; color: #FFFFFF;">${w.title}</h4>
                </div>
                <button class="btn btn-primary btn-sm" onclick="startCustomWorkoutSession('${w.id}')">
                  <i class="fa-solid fa-play"></i> Iniciar Treino
                </button>
              </div>
              <div style="font-size: 0.85rem; color: #9CA3AF; margin-bottom: 1rem;">
                ${w.exercises.length} Exercícios: ${w.exercises.map(e => e.name).slice(0, 3).join(", ")}${w.exercises.length > 3 ? '...' : ''}
              </div>
              <div style="display: flex; gap: 0.45rem; flex-wrap: wrap;">
                <button class="btn btn-secondary btn-sm" onclick="editCustomWorkoutInBuilder('${w.id}')"><i class="fa-solid fa-pen"></i> Editar</button>
                <button class="btn btn-secondary btn-sm" onclick="duplicateCustomWorkout('${w.id}')"><i class="fa-solid fa-copy"></i> Duplicar</button>
                <button class="btn btn-secondary btn-sm" onclick="setCustomWorkoutAsToday('${w.id}')"><i class="fa-solid fa-star"></i> Usar Hoje</button>
                <button class="btn btn-secondary btn-sm" style="color: #EF4444;" onclick="deleteCustomWorkout('${w.id}')"><i class="fa-solid fa-trash"></i> Excluir</button>
              </div>
            </div>
          `;
        }).join("");
      }
    }

    const divSelect = document.getElementById("builder-division");
    if (divSelect) {
      handleBuilderDivisionChange(divSelect.value);
    }

    if (tempBuilderExercises.length === 0 && !document.getElementById("builder-workout-id").value) {
      if (customList.length > 0) {
        tempBuilderExercises = JSON.parse(JSON.stringify(customList[0].exercises));
        document.getElementById("builder-workout-id").value = customList[0].id;
        document.getElementById("builder-title").value = customList[0].title;
        document.getElementById("builder-division").value = customList[0].division || "upper_lower";
        document.getElementById("builder-goal").value = customList[0].objective || "Hipertrofia";
        if (document.getElementById("builder-level")) {
          document.getElementById("builder-level").value = customList[0].level || "Intermediário";
        }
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

  window.handleBuilderGoalChange = function (goalValue) {
    const params = UniFitWorkoutBuilder.getGoalParameters(goalValue);
    tempBuilderExercises.forEach(ex => {
      ex.reps = params.reps;
      ex.restSeconds = params.restSeconds;
    });
    renderBuilderSelectedExercisesList();
    showUniFitToast(`Repetições e descanso ajustados para o objetivo: ${goalValue}.`, "green");
  };

  window.handleBuilderLevelChange = function (levelValue) {
    const user = UniFitAuth.getCurrentUser() || { weight: 72 };
    let mult = 0.55;
    if (levelValue === "Iniciante") mult = 0.4;
    if (levelValue === "Avançado") mult = 0.75;
    tempBuilderExercises.forEach(ex => {
      if (ex.equipment !== "Peso Corporal") {
        ex.suggestedWeightKg = Math.max(5, Math.round((user.weight || 72) * mult));
      }
    });
    renderBuilderSelectedExercisesList();
  };

  function renderBuilderSelectedExercisesList() {
    const listEl = document.getElementById("builder-selected-exercises-list");
    const countEl = document.getElementById("builder-ex-count");
    if (countEl) countEl.innerText = tempBuilderExercises.length;
    if (!listEl) return;

    if (tempBuilderExercises.length === 0) {
      listEl.innerHTML = `<p style="color: #9CA3AF; font-size: 0.9rem; text-align: center; padding: 1.5rem 0;">Nenhum exercício adicionado. Clique em "Adicionar Exercício" ou "Sugerir Sessão".</p>`;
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
            <input type="number" class="form-control" style="padding: 0.35rem 0.5rem; font-size: 0.85rem;" value="${ex.suggestedWeightKg !== undefined ? ex.suggestedWeightKg : 20}" onchange="tempBuilderExercises[${idx}].suggestedWeightKg = parseFloat(this.value)||0">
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
    if (document.getElementById("builder-level")) {
      document.getElementById("builder-level").value = w.level || "Intermediário";
    }
    handleBuilderDivisionChange(w.division || "upper_lower");
    tempBuilderExercises = JSON.parse(JSON.stringify(w.exercises));
    selectBuilderVolume(w.volume || "medio");
    renderBuilderSelectedExercisesList();
    window.scrollTo({ top: document.getElementById("workout-builder-section").offsetTop - 80, behavior: "smooth" });
  };

  window.generateAutoExercisesForBuilder = function () {
    const user = UniFitAuth.getCurrentUser() || {};
    const division = document.getElementById("builder-division").value || "upper_lower";
    const volume = document.getElementById("builder-volume").value || "medio";
    const goal = document.getElementById("builder-goal").value || "Hipertrofia";
    const experience = document.getElementById("builder-level")?.value || user.experience || "Intermediário";

    const generated = UniFitAlgorithm.generateWorkoutPlan({
      ...user,
      division,
      volume,
      goal,
      experience
    });

    if (generated && generated.daysPlan && generated.daysPlan.length > 0) {
      tempBuilderExercises = JSON.parse(JSON.stringify(generated.daysPlan[0].exercises));
      renderBuilderSelectedExercisesList();
      showUniFitToast(`Sessão gerada com base em ${division.toUpperCase()} / ${volume}!`, "green");
    }
  };

  window.handleSaveCustomWorkout = function (e) {
    e.preventDefault();
    const title = document.getElementById("builder-title").value.trim();
    const division = document.getElementById("builder-division").value;
    const volume = document.getElementById("builder-volume").value;
    const goal = document.getElementById("builder-goal").value;
    const level = document.getElementById("builder-level")?.value || "Intermediário";

    if (!title) {
      showUniFitToast("Informe um nome para o treino.", "red");
      return;
    }

    if (tempBuilderExercises.length === 0) {
      showUniFitToast("Adicione pelo menos 1 exercício à ficha!", "red");
      return;
    }

    const workoutObj = {
      id: document.getElementById("builder-workout-id").value || ("custom_" + Date.now()),
      title,
      division,
      volume,
      objective: goal,
      level,
      exercises: JSON.parse(JSON.stringify(tempBuilderExercises))
    };

    try {
      const saved = UniFitWorkoutBuilder.saveWorkout(workoutObj);
      document.getElementById("builder-workout-id").value = saved.id;
      showUniFitToast("Treino personalizado salvo com sucesso!", "green");
      renderWorkoutBuilderScreen();
      renderDashboard();
    } catch (err) {
      showUniFitToast(err.message, "yellow");
      if (err.requiresUpgrade) {
        openCheckoutModal("pro_elite");
      }
    }
  };

  window.startBuilderDraftSession = function () {
    if (!tempBuilderExercises || tempBuilderExercises.length === 0) {
      showUniFitToast("Adicione pelo menos 1 exercício para executar o treino!", "yellow");
      openAddExerciseModal();
      return;
    }
    const title = (document.getElementById("builder-title")?.value || "").trim() || "Treino Livre (Formato IA)";
    const division = document.getElementById("builder-division")?.value || "custom";
    const volume = document.getElementById("builder-volume")?.value || "medio";
    const goal = document.getElementById("builder-goal")?.value || "Hipertrofia";
    const level = document.getElementById("builder-level")?.value || "Intermediário";

    startActiveWorkoutSession({
      id: "draft_" + Date.now(),
      title,
      division,
      volume,
      objective: goal,
      level,
      exercises: JSON.parse(JSON.stringify(tempBuilderExercises))
    });
  };

  window.startCustomWorkoutSession = function (workoutId) {
    const w = UniFitWorkoutBuilder.getWorkoutById(workoutId);
    if (!w) return;
    startActiveWorkoutSession(w);
  };

  window.setCustomWorkoutAsToday = function (workoutId) {
    if (UniFitWorkoutBuilder.setAsTodayWorkout(workoutId)) {
      selectedDashboardDayIndex = 0;
      selectedDashboardSelectionKey = "ai:0";
      showUniFitToast("Treino definido como Treino de Hoje no Dashboard!", "green");
      renderDashboard();
    }
  };

  window.duplicateCustomWorkout = function (workoutId) {
    try {
      UniFitWorkoutBuilder.duplicateWorkout(workoutId);
      showUniFitToast("Treino duplicado com sucesso!", "green");
      renderWorkoutBuilderScreen();
    } catch (err) {
      showUniFitToast(err.message, "yellow");
      if (err.requiresUpgrade) openCheckoutModal("pro_elite");
    }
  };

  window.deleteCustomWorkout = function (workoutId) {
    if (!confirm("Deseja excluir esta ficha personalizada?")) return;
    UniFitWorkoutBuilder.deleteWorkout(workoutId);
    if (document.getElementById("builder-workout-id").value === workoutId) {
      resetBuilderFormToNew();
    }
    showUniFitToast("Treino removido.", "green");
    renderWorkoutBuilderScreen();
  };

  // ==========================================================================
  // MODAL DE ADIÇÃO DE EXERCÍCIO (MONTADOR OU PLAYER AO VIVO)
  // ==========================================================================
  let addExerciseModalTarget = "builder";

  window.openAddExerciseModal = function () {
    addExerciseModalTarget = "builder";
    const titleEl = document.getElementById("add-ex-modal-title");
    if (titleEl) titleEl.innerText = "Adicionar Exercício à Ficha";
    renderAddExerciseModalList();
    openModal("add-exercise-modal");
  };

  window.openAddExerciseModalForPlayer = function () {
    addExerciseModalTarget = "player";
    const titleEl = document.getElementById("add-ex-modal-title");
    if (titleEl) titleEl.innerText = "Escolher / Adicionar Exercício ao Treino Atual";
    renderAddExerciseModalList();
    openModal("add-exercise-modal");
  };

  function renderAddExerciseModalList() {
    const query = (document.getElementById("add-ex-search-input")?.value || "").toLowerCase().trim();
    const catFilter = document.getElementById("add-ex-cat-filter")?.value || "Todos";
    const container = document.getElementById("add-ex-list-container");
    if (!container) return;

    let list = (window.UniFitExerciseService ? window.UniFitExerciseService.getAll() : window.EXERCISES_DATABASE) || [];
    if (catFilter !== "Todos") {
      list = list.filter(e => e.category === catFilter);
    }
    if (query) {
      list = list.filter(e =>
        (e.name || "").toLowerCase().includes(query) ||
        (e.category || "").toLowerCase().includes(query) ||
        (e.equipment || "").toLowerCase().includes(query)
      );
    }

    if (list.length === 0) {
      container.innerHTML = `<p style="color:#9CA3AF; text-align:center; padding:1.5rem 0;">Nenhum exercício encontrado com este filtro.</p>`;
      return;
    }

    container.innerHTML = list.map(ex => `
      <div style="display: flex; justify-content: space-between; align-items: center; padding: 0.75rem 1rem; background: rgba(30,41,59,0.5); border-radius: 8px; border: 1px solid var(--border-color); gap: 0.5rem;">
        <div>
          <strong style="color: #FFFFFF; font-size: 0.95rem;">${ex.name}</strong>
          <div style="font-size: 0.78rem; color: #9CA3AF;">${ex.category} • ${ex.equipment} • ${ex.movementType || 'Composto'} • ${ex.recommendedSets || 3}x${ex.recommendedReps || '8-12'}</div>
        </div>
        <button type="button" class="btn btn-primary btn-sm" onclick="addExerciseToBuilder('${ex.id}')">
          <i class="fa-solid fa-plus"></i> ${addExerciseModalTarget === 'player' ? 'Treinar' : 'Adicionar'}
        </button>
      </div>
    `).join("");
  }

  window.handleFilterAddExerciseModal = function () {
    renderAddExerciseModalList();
  };

  window.addExerciseToBuilder = function (exId) {
    const ex = window.UniFitExerciseService ? window.UniFitExerciseService.getById(exId) : null;
    if (!ex) return;

    const user = UniFitAuth.getCurrentUser() || {};
    const volKey = document.getElementById("builder-volume")?.value || user.volume || "medio";
    const volConfig = UniFitAlgorithm.SUPPORTED_VOLUMES[volKey] || UniFitAlgorithm.SUPPORTED_VOLUMES.medio;
    const goal = document.getElementById("builder-goal")?.value || user.goal || "Hipertrofia";
    const goalParams = UniFitWorkoutBuilder.getGoalParameters(goal);

    const formattedEx = {
      ...ex,
      sets: ex.recommendedSets || volConfig.baseSets,
      reps: goalParams.reps || ex.recommendedReps || "8-12",
      suggestedWeightKg: ex.equipment === "Peso Corporal" ? 0 : 20,
      restSeconds: goalParams.restSeconds || ex.recommendedRestSeconds || 60
    };

    if (addExerciseModalTarget === "player" && workoutSessionInstance.activeWorkout) {
      workoutSessionInstance.addExerciseToActiveWorkout(formattedEx);
      renderWorkoutPlayerScreen();
      closeModal("add-exercise-modal");
      showUniFitToast(`'${ex.name}' adicionado ao treino no formato IA!`, "green");
      addExerciseModalTarget = "builder";
      return;
    }

    tempBuilderExercises.push(formattedEx);

    renderBuilderSelectedExercisesList();
    closeModal("add-exercise-modal");
    showUniFitToast(`'${ex.name}' adicionado à ficha!`, "green");
  };

  // ==========================================================================
  // MODAL DE SUBSTITUIÇÃO INTELIGENTE + ESCOLHA LIVRE (SWAP MODAL)
  // ==========================================================================
  window.openBuilderExerciseSwapModal = function (idx) {
    swapMode = "builder";
    swapExerciseTargetIndex = idx;
    const targetEx = tempBuilderExercises[idx];
    if (!targetEx) return;

    document.getElementById("swap-original-name").innerText = targetEx.name;
    const anyInput = document.getElementById("swap-any-search-input");
    if (anyInput) anyInput.value = "";
    renderSmartSwapCandidates(targetEx);
    renderSwapAnyCatalogList(targetEx.id);
    openModal("exercise-swap-modal");
  };

  window.openCurrentExerciseSwapModal = function () {
    swapMode = "live";
    const currentEx = workoutSessionInstance.getCurrentExercise();
    if (!currentEx) return;

    swapExerciseTargetIndex = workoutSessionInstance.currentExerciseIndex;
    document.getElementById("swap-original-name").innerText = currentEx.name;
    const anyInput = document.getElementById("swap-any-search-input");
    if (anyInput) anyInput.value = "";
    renderSmartSwapCandidates(currentEx);
    renderSwapAnyCatalogList(currentEx.id);
    openModal("exercise-swap-modal");
  };

  function renderSwapAnyCatalogList(excludeId = "") {
    const container = document.getElementById("swap-any-list");
    if (!container) return;
    const query = (document.getElementById("swap-any-search-input")?.value || "").toLowerCase().trim();
    let all = (window.UniFitExerciseService ? window.UniFitExerciseService.getAll() : window.EXERCISES_DATABASE) || [];
    all = all.filter(ex => ex.id !== excludeId);
    if (query) {
      all = all.filter(ex =>
        (ex.name || "").toLowerCase().includes(query) ||
        (ex.category || "").toLowerCase().includes(query) ||
        (ex.equipment || "").toLowerCase().includes(query)
      );
    }
    container.innerHTML = all.slice(0, 25).map(ex => `
      <div style="display:flex; justify-content:space-between; align-items:center; padding:0.55rem 0.75rem; background:rgba(15,23,42,0.55); border-radius:8px; border:1px solid var(--border-color); gap:0.5rem;">
        <div>
          <strong style="color:#FFFFFF; font-size:0.86rem;">${ex.name}</strong>
          <div style="font-size:0.74rem; color:#9CA3AF;">${ex.category} • ${ex.equipment}</div>
        </div>
        <button type="button" class="btn btn-secondary btn-sm" style="padding:0.25rem 0.6rem; font-size:0.75rem;" onclick="applySmartExerciseSwap('${ex.id}')">
          Escolher
        </button>
      </div>
    `).join("") || `<p style="color:#9CA3AF; font-size:0.82rem; margin:0;">Nenhum exercício encontrado.</p>`;
  }

  window.handleFilterSwapAnyCatalog = function () {
    const currentId = swapMode === "live"
      ? (workoutSessionInstance.getCurrentExercise()?.id || "")
      : (tempBuilderExercises[swapExerciseTargetIndex]?.id || "");
    renderSwapAnyCatalogList(currentId);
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
    const candidate = window.UniFitExerciseService ? window.UniFitExerciseService.getById(candidateId) : null;
    if (!candidate) return;

    if (swapMode === "builder") {
      if (swapExerciseTargetIndex !== null && tempBuilderExercises[swapExerciseTargetIndex]) {
        const oldEx = tempBuilderExercises[swapExerciseTargetIndex];
        tempBuilderExercises[swapExerciseTargetIndex] = {
          ...candidate,
          sets: oldEx.sets || 3,
          reps: oldEx.reps || "8-12",
          suggestedWeightKg: oldEx.suggestedWeightKg || 20,
          restSeconds: oldEx.restSeconds || 60
        };
        renderBuilderSelectedExercisesList();
        closeModal("exercise-swap-modal");
        showUniFitToast(`'${oldEx.name}' substituído por '${candidate.name}'!`, "green");
      }
    } else if (swapMode === "live") {
      workoutSessionInstance.swapExercise(swapExerciseTargetIndex, candidate, "Substituição durante execução");
      renderWorkoutPlayerScreen();
      closeModal("exercise-swap-modal");
      showUniFitToast(`Exercício ao vivo substituído com sucesso!`, "green");
    }
  };

  // ==========================================================================
  // MODO DE TREINO AO VIVO (PLAYER INTERATIVO, PAUSA & PERSISTÊNCIA)
  // ==========================================================================
  let elapsedTimerInterval = null;

  window.startTodayWorkoutSession = function (startExIdx = 0) {
    const resolved = resolveSelectedDashboardWorkout();
    if (!resolved || !resolved.workout) {
      showUniFitToast("Nenhuma ficha encontrada. Crie uma ficha primeiro!", "yellow");
      openModal("onboarding-modal");
      return;
    }
    startActiveWorkoutSession(resolved.workout, parseInt(startExIdx) || 0);
  };

  window.handlePlayerSwitchWorkout = function (selectionVal) {
    const val = String(selectionVal || "");
    const plan = window.UniFitStorage.get(UniFitAuth.STORAGE_KEYS.PLAN);
    const customList = window.UniFitWorkoutBuilder ? UniFitWorkoutBuilder.getCustomWorkouts() : [];
    let targetWorkout = null;

    if (val.startsWith("custom:")) {
      const cId = val.replace("custom:", "");
      targetWorkout = customList.find(w => w.id === cId);
    } else if (val.startsWith("ai:") && plan && Array.isArray(plan.daysPlan)) {
      const idx = parseInt(val.replace("ai:", "")) || 0;
      targetWorkout = plan.daysPlan[idx];
    }

    if (!targetWorkout) return;
    selectedDashboardSelectionKey = val;
    if (val.startsWith("ai:")) selectedDashboardDayIndex = parseInt(val.replace("ai:", "")) || 0;
    workoutSessionInstance.startWorkout(targetWorkout);
    renderWorkoutPlayerScreen();
    syncPauseButtonUI();
    showUniFitToast(`Treino alternado para: ${targetWorkout.title || targetWorkout.dayName}`, "green");
  };

  window.jumpToPlayerExercise = function (idx) {
    if (workoutSessionInstance.jumpToExercise(idx)) {
      renderWorkoutPlayerScreen();
    }
  };

  function renderPlayerWorkoutSwitcherAndPills() {
    const switcher = document.getElementById("player-workout-switcher");
    if (switcher) {
      const plan = window.UniFitStorage.get(UniFitAuth.STORAGE_KEYS.PLAN);
      const customList = window.UniFitWorkoutBuilder ? UniFitWorkoutBuilder.getCustomWorkouts() : [];
      const activeTitle = workoutSessionInstance.activeWorkout?.title || "";
      const activeId = workoutSessionInstance.activeWorkout?.id || "";

      let html = "";
      if (plan && Array.isArray(plan.daysPlan) && plan.daysPlan.length > 0) {
        html += `<optgroup label="🤖 Divisão Semanal da IA">` + plan.daysPlan.map((d, idx) => {
          const isSel = (activeId && d.id === activeId) || (!activeId && d.title === activeTitle);
          return `<option value="ai:${idx}" ${isSel ? 'selected' : ''}>${d.dayName}: ${d.title}</option>`;
        }).join("") + `</optgroup>`;
      }
      if (customList.length > 0) {
        html += `<optgroup label="🛠️ Meus Treinos Escolhidos">` + customList.map(w => {
          const isSel = (activeId && w.id === activeId) || w.title === activeTitle;
          return `<option value="custom:${w.id}" ${isSel ? 'selected' : ''}>${w.title}</option>`;
        }).join("") + `</optgroup>`;
      }
      if (!html) {
        html = `<option value="">${activeTitle || 'Treino Livre'}</option>`;
      }
      switcher.innerHTML = html;
    }

    const pillsContainer = document.getElementById("player-exercise-pills");
    if (pillsContainer && workoutSessionInstance.activeWorkout) {
      const exs = workoutSessionInstance.activeWorkout.exercises || [];
      const currIdx = workoutSessionInstance.currentExerciseIndex;
      pillsContainer.innerHTML = exs.map((item, idx) => {
        const isCurrent = idx === currIdx;
        const isDone = item.completed || (Array.isArray(item.loggedSets) && item.loggedSets.length > 0 && item.loggedSets.every(s => s.completed));
        const cls = isCurrent ? "btn-primary" : "btn-secondary";
        return `
          <button type="button" class="btn btn-sm ${cls}" style="font-size:0.76rem; padding:0.28rem 0.65rem;" onclick="jumpToPlayerExercise(${idx})">
            ${isDone ? '<i class="fa-solid fa-check"></i> ' : ''}${idx + 1}. ${item.name}
          </button>
        `;
      }).join("");
    }
  }

  window.resumeSavedWorkoutSession = function () {
    const restored = workoutSessionInstance.restoreActiveSession();
    if (!restored) {
      showUniFitToast("Nenhuma sessão pendente encontrada.", "yellow");
      return;
    }
    renderWorkoutPlayerScreen();
    syncPauseButtonUI();
    showSection("workout-player-section");
    startElapsedTimerLoop();
    showUniFitToast("Sessão anterior retomada de onde você parou!", "green");
  };

  window.discardSavedWorkoutSession = function () {
    if (confirm("Deseja descartar o progresso do treino em andamento?")) {
      workoutSessionInstance.clearSessionStateFromDisk();
      workoutSessionInstance.activeWorkout = null;
      renderDashboard();
    }
  };

  function startActiveWorkoutSession(workoutPlan, startExIdx = 0) {
    workoutSessionInstance.startWorkout(workoutPlan);
    if (startExIdx > 0) {
      workoutSessionInstance.jumpToExercise(startExIdx);
    }
    renderWorkoutPlayerScreen();
    syncPauseButtonUI();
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

  function syncPauseButtonUI() {
    const isPaused = workoutSessionInstance.isPaused;
    const btn = document.getElementById("btn-player-pause");
    const statusBadge = document.getElementById("player-session-status");

    if (isPaused) {
      if (btn) btn.innerHTML = `<i class="fa-solid fa-play"></i> Retomar`;
      if (statusBadge) {
        statusBadge.className = "player-status-badge status-paused";
        statusBadge.innerHTML = `<i class="fa-solid fa-pause" style="font-size:0.5rem;"></i> PAUSADO`;
      }
    } else {
      if (btn) btn.innerHTML = `<i class="fa-solid fa-pause"></i> Pausar`;
      if (statusBadge) {
        statusBadge.className = "player-status-badge status-running";
        statusBadge.innerHTML = `<i class="fa-solid fa-circle" style="font-size:0.5rem;"></i> EM EXECUÇÃO`;
      }
    }
  }

  window.handleTogglePauseSession = function () {
    const isPaused = workoutSessionInstance.togglePause();
    syncPauseButtonUI();
    showUniFitToast(
      isPaused ? "Treino pausado. Respire e retome quando estiver pronto." : "Treino retomado!",
      isPaused ? "yellow" : "green"
    );
  };

  window.handlePauseAndExitSession = function () {
    if (!workoutSessionInstance.isPaused) {
      workoutSessionInstance.togglePause();
    }
    workoutSessionInstance.saveSessionStateToDisk();
    if (elapsedTimerInterval) clearInterval(elapsedTimerInterval);
    showUniFitToast("Treino salvo! Você pode retomá-lo a qualquer momento no Dashboard.", "green");
    showSection("dashboard-section");
  };

  window.handlePlayerSetInputChange = function (setIdx) {
    const exIdx = workoutSessionInstance.currentExerciseIndex;
    const weightVal = document.getElementById(`set-weight-${setIdx}`)?.value;
    const repsVal = document.getElementById(`set-reps-${setIdx}`)?.value;
    workoutSessionInstance.updateSetValues(exIdx, setIdx, weightVal, repsVal);
  };

  window.handlePlayerLoadModeChange = function (mode) {
    const exIdx = workoutSessionInstance.currentExerciseIndex;
    workoutSessionInstance.setExerciseLoadMode(exIdx, mode);
    renderWorkoutPlayerScreen();
    showUniFitToast(`Unidade alterada para: ${WorkoutSessionManager.getLoadModeLabel(mode)}.`, "green");
  };

  window.handleAddSetToActiveExercise = function () {
    const exIdx = workoutSessionInstance.currentExerciseIndex;
    workoutSessionInstance.addSetToExercise(exIdx);
    renderWorkoutPlayerScreen();
  };

  window.handleRemoveSetFromActiveExercise = function (setIdx) {
    const exIdx = workoutSessionInstance.currentExerciseIndex;
    workoutSessionInstance.removeSetFromExercise(exIdx, setIdx);
    renderWorkoutPlayerScreen();
  };

  window.handleCancelWorkoutSession = function () {
    if (!confirm("Deseja cancelar esta sessão de treino? Os dados não concluídos desta sessão serão descartados.")) return;
    if (elapsedTimerInterval) clearInterval(elapsedTimerInterval);
    workoutSessionInstance.cancelWorkout();
    showUniFitToast("Sessão cancelada.", "yellow");
    showSection("dashboard-section");
  };

  function renderWorkoutPlayerScreen() {
    renderPlayerWorkoutSwitcherAndPills();
    let ex = workoutSessionInstance.getCurrentExercise();
    if (!ex) return;

    if (typeof workoutSessionInstance._normalizeExerciseForSession === "function") {
      ex = workoutSessionInstance._normalizeExerciseForSession(ex);
      workoutSessionInstance.activeWorkout.exercises[workoutSessionInstance.currentExerciseIndex] = ex;
    }

    if (!Array.isArray(ex.loggedSets) || ex.loggedSets.length === 0) {
      const nSets = parseInt(ex.sets) || 3;
      ex.loggedSets = Array.from({ length: nSets }, (_, i) => ({
        setNumber: i + 1,
        targetReps: ex.reps || "8-12",
        referenceWeightKg: null,
        referenceReps: null,
        weightKg: ex.suggestedWeightKg !== undefined ? ex.suggestedWeightKg : 20,
        repsDone: 10,
        completed: false
      }));
    }

    const loadMode = ex.loadMode || (typeof WorkoutSessionManager.detectDefaultLoadMode === "function" ? WorkoutSessionManager.detectDefaultLoadMode(ex) : "total");
    const unitLabel = loadMode === "per_dumbbell" ? "kg/halter" : (loadMode === "bodyweight" ? "+kg" : "kg");

    document.getElementById("player-ex-name").innerText = ex.name;
    document.getElementById("player-ex-category").innerText = ex.category;
    document.getElementById("player-ex-equipment").innerText = ex.equipment || "Barra / Máquina";
    document.getElementById("player-ex-equipment-tag").innerText = ex.equipment || "Geral";
    document.getElementById("player-ex-visual").innerHTML = ex.svgIllustration || "";

    const modeSelect = document.getElementById("player-load-mode-select");
    if (modeSelect) modeSelect.value = loadMode;
    const thWeight = document.getElementById("player-th-weight");
    if (thWeight) {
      thWeight.innerText = loadMode === "per_dumbbell" ? "Carga / Halter" : (loadMode === "bodyweight" ? "Adicional (kg)" : "Carga Total (kg)");
    }

    const historyInfo = workoutSessionInstance.getPreviousPerformanceForExercise(ex.id);
    const historyTextEl = document.getElementById("player-ex-history-text");
    if (historyTextEl) {
      if (historyInfo) {
        const parsedDate = historyInfo.date && historyInfo.date.includes("-")
          ? new Date(historyInfo.date + "T00:00:00").toLocaleDateString("pt-BR")
          : (historyInfo.date || "Anterior");
        const prevSuffix = historyInfo.loadMode === "per_dumbbell" ? " kg/halter" : " kg";
        const setsDetail = Array.isArray(historyInfo.setsLog) && historyInfo.setsLog.length > 0
          ? ` • Séries: ${historyInfo.setsLog.map(s => `${s.weightKg}×${s.repsDone}`).join(" | ")}`
          : "";
        historyTextEl.innerHTML = `<span style="color:#4ADE80;">${historyInfo.weightUsed}${prevSuffix}</span> × ${historyInfo.repsDone} reps (${parsedDate})${setsDetail}`;
      } else {
        historyTextEl.innerText = "Primeira vez realizando este exercício";
      }
    }

    const progBanner = document.getElementById("player-progression-banner");
    if (progBanner && window.UniFitAlgorithm && UniFitAlgorithm.analyzeProgressionForExercise) {
      const historyList = window.UniFitStorage ? window.UniFitStorage.get("unifit_history", []) : [];
      const user = UniFitAuth.getCurrentUser() || {};
      const prog = UniFitAlgorithm.analyzeProgressionForExercise(ex.id, historyList, user);
      if (prog && prog.sessionsCount !== 0) {
        progBanner.style.display = "block";
        progBanner.innerHTML = `<i class="fa-solid fa-arrow-trend-up" style="color:#38BDF8;"></i> <strong>${prog.recommendationTitle}:</strong> ${prog.recommendationReason}`;
      } else {
        progBanner.style.display = "none";
      }
    }

    const instructionsEl = document.getElementById("player-ex-instructions");
    if (instructionsEl) {
      instructionsEl.innerHTML = ex.instructions && ex.instructions.length > 0
        ? ex.instructions.map(inst => `<li>${inst}</li>`).join("")
        : "<li>Execute o movimento com postura neutra e cadência controlada.</li>";
    }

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

    const tbody = document.getElementById("player-sets-tbody");
    if (tbody) {
      tbody.innerHTML = ex.loggedSets.map((s, idx) => `
        <tr class="player-set-row ${s.completed ? 'completed' : ''}">
          <td class="player-set-col-label" style="font-weight: 700;">
            Série ${s.setNumber}
            ${s.referenceWeightKg !== null && s.referenceWeightKg !== undefined ? `<div class="player-set-prev-ref" style="font-size:0.7rem; color:#9CA3AF; font-weight:400;">Ant: ${s.referenceWeightKg} ${unitLabel}${s.referenceReps ? ' × ' + s.referenceReps : ''}</div>` : ''}
          </td>
          <td class="player-set-col-weight" data-label="Carga (${unitLabel})">
            <div class="player-set-input-wrap">
              <input type="number" class="form-control player-set-input-weight" style="width: 82px; padding: 0.4rem; display:inline-block;" id="set-weight-${idx}" value="${s.weightKg}" min="0" step="0.5" oninput="handlePlayerSetInputChange(${idx})"> <span class="player-set-unit" style="font-size:0.78rem; color:#9CA3AF;">${unitLabel}</span>
            </div>
          </td>
          <td class="player-set-col-reps" data-label="Repetições">
            <div class="player-set-input-wrap">
              <input type="number" class="form-control player-set-input-reps" style="width: 70px; padding: 0.4rem; display:inline-block;" id="set-reps-${idx}" value="${s.repsDone}" min="1" oninput="handlePlayerSetInputChange(${idx})"> <span class="player-set-unit" style="font-size:0.78rem; color:#9CA3AF;">reps</span>
            </div>
          </td>
          <td class="player-set-col-actions" style="display:flex; gap:0.35rem; align-items:center;">
            <button type="button" class="btn btn-sm player-set-confirm-btn ${s.completed ? 'btn-primary' : 'btn-secondary'}" onclick="handleToggleSet(${idx})">
              ${s.completed ? '<i class="fa-solid fa-check"></i> Concluído' : 'Concluir'}
            </button>
            ${ex.loggedSets.length > 1 ? `<button type="button" class="btn-icon btn-danger player-set-remove-btn" style="width:26px; height:26px; font-size:0.7rem;" title="Remover série" onclick="handleRemoveSetFromActiveExercise(${idx})"><i class="fa-solid fa-xmark"></i></button>` : ''}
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
      const ex = workoutSessionInstance.getCurrentExercise();
      startRestTimerVisual((ex && ex.restSeconds) || 60);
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
    if (circleProgress && total > 0) {
      const circumference = 2 * Math.PI * 45;
      const offset = circumference - (remaining / total) * circumference;
      circleProgress.style.strokeDashoffset = offset;
    }
  };

  window.nextExercise = function () {
    if (workoutSessionInstance.activeWorkout && workoutSessionInstance.currentExerciseIndex < workoutSessionInstance.activeWorkout.exercises.length - 1) {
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

  window.finishCurrentWorkoutSession = function () {
    if (elapsedTimerInterval) clearInterval(elapsedTimerInterval);

    const rpeRaw = document.getElementById("player-session-rpe")?.value || "7|Moderado";
    const [rpeNumStr, rpeLabel] = rpeRaw.split("|");
    const result = workoutSessionInstance.finishWorkoutSession({
      perceivedExertion: parseInt(rpeNumStr) || 7,
      rating: rpeLabel || "Moderado"
    });
    if (!result) {
      showSection("dashboard-section");
      return;
    }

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

  // Carrega eventual sessão salva na memória da instância (apenas se usuário autenticado)
  if (UniFitAuth.isAuthenticated()) {
    const restoredSession = workoutSessionInstance.restoreActiveSession();
    if (restoredSession) {
      showUniFitToast("Você possui um treino em andamento salvo no Dashboard.", "green");
    }
  }

  // ==========================================================================
  // EVOLUÇÃO FÍSICA & DESEMPENHO
  // ==========================================================================
  let currentEvolutionDaysFilter = 30;

  function renderEvolutionSection() {
    UniFitEvolution.renderWeightChart("weightEvolutionChart", currentEvolutionDaysFilter);
    UniFitEvolution.renderVolumeChart("volumeEvolutionChart", currentEvolutionDaysFilter);

    // Resumo comparativo do período
    const comp = UniFitEvolution.getPeriodComparison(currentEvolutionDaysFilter);
    const wEl = document.getElementById("evo-comp-workouts");
    const tEl = document.getElementById("evo-comp-tonnage");
    const wtEl = document.getElementById("evo-comp-weight");
    const waEl = document.getElementById("evo-comp-waist");
    if (wEl) wEl.innerText = `${comp.workoutsCount}`;
    if (tEl) tEl.innerText = `${comp.totalTonnageKg.toLocaleString("pt-BR")} kg`;
    if (wtEl) wtEl.innerText = comp.weightDeltaText;
    if (waEl) waEl.innerText = `Cintura: ${comp.waistDeltaText} | Gord: ${comp.bodyFatDeltaText}`;

    const historyList = window.UniFitStorage ? window.UniFitStorage.get("unifit_history", []) : [];
    const exerciseSelect = document.getElementById("progression-exercise-select");
    if (exerciseSelect) {
      const exerciseIds = new Set();
      historyList.forEach(h => {
        if (h.details) h.details.forEach(d => exerciseIds.add(d.id || d.name));
      });

      if (exerciseIds.size === 0) {
        exerciseSelect.innerHTML = `<option value="">Nenhum exercício com carga registrada</option>`;
        UniFitEvolution.drawEmptyCanvasMessage(document.getElementById("exerciseLoadProgressionChart"), "Sem registros de carga para exibir.");
        renderSelectedExerciseEvolutionDetails("");
      } else {
        exerciseSelect.innerHTML = Array.from(exerciseIds).map(id => {
          const ex = window.UniFitExerciseService ? window.UniFitExerciseService.getById(id) : null;
          return `<option value="${id}">${ex ? ex.name : id}</option>`;
        }).join("");

        UniFitEvolution.renderExerciseLoadChart("exerciseLoadProgressionChart", exerciseSelect.value, currentEvolutionDaysFilter);
        renderSelectedExerciseEvolutionDetails(exerciseSelect.value);
      }
    }

    // Tabela de Medidas Registradas
    const measTbody = document.getElementById("measurements-history-tbody");
    if (measTbody) {
      const measurements = UniFitEvolution.getMeasurements().slice().reverse();
      if (measurements.length === 0) {
        measTbody.innerHTML = `<tr><td colspan="9" style="text-align:center; color:#9CA3AF; padding:1.25rem;">Nenhuma medida registrada ainda.</td></tr>`;
      } else {
        measTbody.innerHTML = measurements.map(m => `
          <tr>
            <td>${new Date(m.date + "T00:00:00").toLocaleDateString("pt-BR")}</td>
            <td style="font-weight:700; color:#4ADE80;">${m.weight} kg</td>
            <td>${m.arm || '-'}</td>
            <td>${m.chest || '-'}</td>
            <td>${m.waist || '-'}</td>
            <td>${m.hips || '-'}</td>
            <td>${m.legs || '-'}</td>
            <td>${m.calves || '-'}</td>
            <td>${m.bodyFat ? m.bodyFat + '%' : '-'}</td>
          </tr>
        `).join("");
      }
    }

    renderEvolutionPhotosGallery();

    const historyTbody = document.getElementById("workout-history-tbody");
    if (historyTbody) {
      if (historyList.length === 0) {
        historyTbody.innerHTML = `<tr><td colspan="7" style="text-align: center; color: #9CA3AF; padding: 2rem;">Nenhuma sessão de treino concluída ainda.</td></tr>`;
      } else {
        historyTbody.innerHTML = historyList.map(h => {
          const hId = h.id || h.sessionId;
          const rpeText = h.feedback?.rating ? ` <span class="badge badge-gray" style="font-size:0.68rem;">${h.feedback.rating}</span>` : "";
          return `
          <tr>
            <td>${new Date(h.date + "T00:00:00").toLocaleDateString("pt-BR")}</td>
            <td style="font-weight:600; color:#FFFFFF;">${h.workoutTitle}${rpeText}</td>
            <td>${h.durationMinutes} min</td>
            <td>${(h.totalTonnageKg || 0).toLocaleString("pt-BR")} kg</td>
            <td>${h.completedSetsCount || h.exercisesCompleted || 0}</td>
            <td><span class="badge badge-green">+${h.xpEarned} XP</span></td>
            <td>
              <button type="button" class="btn btn-secondary btn-sm" onclick="openEditHistoryModal('${hId}', 0)">
                <i class="fa-solid fa-pen"></i> Cargas
              </button>
            </td>
          </tr>`;
        }).join("");
      }
    }
  }

  function renderSelectedExerciseEvolutionDetails(exerciseId) {
    const statsRow = document.getElementById("evo-ex-stats-row");
    const progBox = document.getElementById("evo-ex-progression-box");
    const histListEl = document.getElementById("evo-ex-history-list");

    if (!exerciseId) {
      if (statsRow) statsRow.style.display = "none";
      if (progBox) progBox.style.display = "none";
      if (histListEl) histListEl.innerHTML = "";
      return;
    }

    const details = UniFitEvolution.getExerciseHistoryDetails(exerciseId);
    const historyRaw = window.UniFitStorage ? window.UniFitStorage.get("unifit_history", []) : [];
    const user = UniFitAuth.getCurrentUser() || {};

    if (statsRow) {
      statsRow.style.display = "grid";
      const suffix = details.lastLoadMode === "per_dumbbell" ? " kg/halter" : " kg";
      document.getElementById("evo-ex-max-load").innerText = `${details.maxWeightKg}${suffix}`;
      document.getElementById("evo-ex-last-load").innerText = `${details.lastWeightKg}${suffix}`;
      document.getElementById("evo-ex-sessions-count").innerText = `${details.sessionsCount}`;
      document.getElementById("evo-ex-load-mode").innerText = WorkoutSessionManager.getLoadModeLabel(details.lastLoadMode);
    }

    if (progBox && window.UniFitAlgorithm && UniFitAlgorithm.analyzeProgressionForExercise) {
      const prog = UniFitAlgorithm.analyzeProgressionForExercise(exerciseId, historyRaw, user);
      progBox.style.display = "block";
      progBox.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.5rem; margin-bottom:0.35rem;">
          <strong style="color:#38BDF8;"><i class="fa-solid fa-arrow-trend-up"></i> ${prog.recommendationTitle}</strong>
          <span class="badge ${prog.badgeClass || 'badge-gray'}">${prog.badgeLabel}</span>
        </div>
        <div style="font-size:0.84rem; color:#CBD5E1;">${prog.recommendationReason}</div>
      `;
    }

    if (histListEl) {
      if (details.entries.length === 0) {
        histListEl.innerHTML = `<p style="color:#9CA3AF; font-size:0.85rem;">Nenhum registro encontrado para este exercício.</p>`;
      } else {
        histListEl.innerHTML = `
          <h4 style="color:#FFFFFF; margin:0.25rem 0 0.35rem 0;">Histórico Individual de Sessões</h4>
          ${details.entries.slice(0, 10).map(e => {
            const unit = e.loadMode === "per_dumbbell" ? "kg/halter" : "kg";
            const setsText = e.setsLog.length > 0
              ? e.setsLog.map(s => `S${s.setNumber}: ${s.weightKg} ${unit} × ${s.repsDone}`).join(" • ")
              : `${e.weightUsed} ${unit} × ${e.repsDone} reps`;
            return `
              <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.65rem; padding:0.75rem 1rem; background:rgba(15,23,42,0.55); border-radius:10px; border:1px solid var(--border-color);">
                <div>
                  <div style="font-size:0.86rem; color:#FFFFFF; font-weight:600;">
                    ${new Date(e.date + "T00:00:00").toLocaleDateString("pt-BR")} — <span style="color:#4ADE80;">${e.weightUsed} ${unit}</span> <span style="color:#9CA3AF; font-weight:400;">(${e.workoutTitle})</span>
                  </div>
                  <div style="font-size:0.78rem; color:#9CA3AF; margin-top:0.2rem;">${setsText}</div>
                </div>
                <button type="button" class="btn btn-secondary btn-sm" onclick="openEditHistoryModal('${e.historyId}', ${e.exerciseIndex})">
                  <i class="fa-solid fa-pen"></i> Editar
                </button>
              </div>
            `;
          }).join("")}
        `;
      }
    }
  }

  window.setEvolutionPeriodFilter = function (btnEl, daysCount) {
    currentEvolutionDaysFilter = daysCount;
    document.querySelectorAll(".filter-period-btn").forEach(b => b.classList.remove("active"));
    btnEl.classList.add("active");
    renderEvolutionSection();
  };

  window.handleExerciseProgressionSelectChange = function (exerciseId) {
    if (!exerciseId) return;
    UniFitEvolution.renderExerciseLoadChart("exerciseLoadProgressionChart", exerciseId, currentEvolutionDaysFilter);
    renderSelectedExerciseEvolutionDetails(exerciseId);
  };

  // ==========================================================================
  // MODAL DE EDIÇÃO DE REGISTROS DE CARGAS SALVOS NO HISTÓRICO
  // ==========================================================================
  let editingHistorySessionId = null;

  window.openEditHistoryModal = function (historyId, exerciseIdx = 0) {
    const historyList = window.UniFitStorage ? window.UniFitStorage.get("unifit_history", []) : [];
    const session = historyList.find(h => (h.id === historyId || h.sessionId === historyId));
    if (!session || !Array.isArray(session.details) || session.details.length === 0) {
      showUniFitToast("Esta sessão não possui exercícios detalhados editáveis.", "yellow");
      return;
    }

    editingHistorySessionId = session.id || session.sessionId;
    document.getElementById("edit-hist-id").value = editingHistorySessionId;
    document.getElementById("edit-hist-title").innerText = `Editar: ${session.workoutTitle}`;
    document.getElementById("edit-hist-subtitle").innerText = `Data: ${new Date(session.date + "T00:00:00").toLocaleDateString("pt-BR")} • Volume atual: ${(session.totalTonnageKg || 0).toLocaleString("pt-BR")} kg`;

    const exSelect = document.getElementById("edit-hist-ex-select");
    exSelect.innerHTML = session.details.map((d, idx) => `<option value="${idx}">${d.name}</option>`).join("");
    exSelect.value = String(session.details[exerciseIdx] ? exerciseIdx : 0);

    renderEditHistoryExerciseSets(exSelect.value);
    openModal("edit-history-modal");
  };

  window.renderEditHistoryExerciseSets = function (exerciseIdxStr) {
    const idx = parseInt(exerciseIdxStr) || 0;
    const historyList = window.UniFitStorage ? window.UniFitStorage.get("unifit_history", []) : [];
    const session = historyList.find(h => (h.id === editingHistorySessionId || h.sessionId === editingHistorySessionId));
    if (!session || !session.details[idx]) return;

    const exDetail = session.details[idx];
    const modeSelect = document.getElementById("edit-hist-load-mode");
    if (modeSelect) modeSelect.value = exDetail.loadMode || "total";

    const setsContainer = document.getElementById("edit-hist-sets-container");
    let setsToShow = Array.isArray(exDetail.setsLog) && exDetail.setsLog.length > 0 ? exDetail.setsLog : [];
    if (setsToShow.length === 0) {
      const count = Math.max(1, parseInt(exDetail.totalSets) || parseInt(exDetail.setsCompleted) || 3);
      for (let i = 1; i <= count; i++) {
        setsToShow.push({
          setNumber: i,
          weightKg: exDetail.weightUsed || 0,
          repsDone: exDetail.repsDone || 10,
          completed: true
        });
      }
    }

    setsContainer.innerHTML = setsToShow.map((s, i) => `
      <div class="edit-hist-set-row" style="display:flex; gap:0.5rem; align-items:center; background:rgba(15,23,42,0.55); padding:0.55rem 0.75rem; border-radius:8px; border:1px solid var(--border-color);">
        <span style="min-width:58px; font-weight:700; color:#FFFFFF; font-size:0.84rem;">Série ${i + 1}</span>
        <input type="number" step="0.5" min="0" class="form-control edit-set-weight" value="${s.weightKg}" style="padding:0.35rem 0.5rem;" placeholder="kg">
        <span style="font-size:0.78rem; color:#9CA3AF;">kg</span>
        <input type="number" min="1" class="form-control edit-set-reps" value="${s.repsDone}" style="padding:0.35rem 0.5rem;" placeholder="reps">
        <span style="font-size:0.78rem; color:#9CA3AF;">reps</span>
      </div>
    `).join("");
  };

  window.addRowToEditHistoryModal = function () {
    const setsContainer = document.getElementById("edit-hist-sets-container");
    if (!setsContainer) return;
    const rows = setsContainer.querySelectorAll(".edit-hist-set-row");
    const nextNum = rows.length + 1;
    const lastWeight = rows.length > 0 ? rows[rows.length - 1].querySelector(".edit-set-weight")?.value || 20 : 20;
    const lastReps = rows.length > 0 ? rows[rows.length - 1].querySelector(".edit-set-reps")?.value || 10 : 10;

    const div = document.createElement("div");
    div.className = "edit-hist-set-row";
    div.style.cssText = "display:flex; gap:0.5rem; align-items:center; background:rgba(15,23,42,0.55); padding:0.55rem 0.75rem; border-radius:8px; border:1px solid var(--border-color);";
    div.innerHTML = `
      <span style="min-width:58px; font-weight:700; color:#FFFFFF; font-size:0.84rem;">Série ${nextNum}</span>
      <input type="number" step="0.5" min="0" class="form-control edit-set-weight" value="${lastWeight}" style="padding:0.35rem 0.5rem;" placeholder="kg">
      <span style="font-size:0.78rem; color:#9CA3AF;">kg</span>
      <input type="number" min="1" class="form-control edit-set-reps" value="${lastReps}" style="padding:0.35rem 0.5rem;" placeholder="reps">
      <span style="font-size:0.78rem; color:#9CA3AF;">reps</span>
    `;
    setsContainer.appendChild(div);
  };

  window.handleSaveEditedHistorySets = function (e) {
    e.preventDefault();
    const historyId = document.getElementById("edit-hist-id").value;
    const exIdx = parseInt(document.getElementById("edit-hist-ex-select").value) || 0;
    const loadMode = document.getElementById("edit-hist-load-mode").value || "total";

    const updatedSets = [];
    document.querySelectorAll("#edit-hist-sets-container .edit-hist-set-row").forEach((row, idx) => {
      updatedSets.push({
        setNumber: idx + 1,
        weightKg: parseFloat(row.querySelector(".edit-set-weight")?.value) || 0,
        repsDone: parseInt(row.querySelector(".edit-set-reps")?.value) || 1,
        completed: true
      });
    });

    const updated = WorkoutSessionManager.updateHistoryExerciseRecord(historyId, exIdx, updatedSets, loadMode);
    if (updated) {
      closeModal("edit-history-modal");
      showUniFitToast("Cargas e séries atualizadas no histórico!", "green");
      renderEvolutionSection();
      renderDashboard();
    } else {
      showUniFitToast("Não foi possível atualizar o registro.", "red");
    }
  };

  window.handleSaveMeasurementForm = function (e) {
    e.preventDefault();
    try {
      const entry = {
        weight: document.getElementById('m-weight').value,
        arm: document.getElementById('m-arm').value,
        chest: document.getElementById('m-chest').value,
        waist: document.getElementById('m-waist').value,
        hips: document.getElementById('m-hips')?.value,
        legs: document.getElementById('m-legs')?.value,
        calves: document.getElementById('m-calves')?.value,
        bodyFat: document.getElementById('m-bodyfat')?.value
      };

      UniFitEvolution.addMeasurement(entry);
      e.target.reset();
      showUniFitToast("Medidas corporais salvas com sucesso!", "green");
      renderEvolutionSection();
      renderDashboard();
    } catch (err) {
      showUniFitToast(err.message, "red");
    }
  };

  function renderEvolutionPhotosGallery() {
    const container = document.getElementById("evolution-photos-container");
    if (!container) return;

    const photos = UniFitEvolution.getEvolutionPhotos();
    if (photos.length === 0) {
      container.innerHTML = `<p style="grid-column: 1 / -1; color: #9CA3AF; font-size: 0.85rem; padding: 1rem 0;">Nenhuma foto adicionada nesta conta. As fotos são privadas e armazenadas isoladamente no seu dispositivo.</p>`;
      return;
    }

    container.innerHTML = photos.map(p => `
      <div class="evolution-photo-card">
        <img src="${p.dataUrl}" alt="${p.title}">
        <div class="evolution-photo-meta" style="display:flex; justify-content:space-between; align-items:center;">
          <span>${new Date(p.date + "T00:00:00").toLocaleDateString("pt-BR")}</span>
          <button type="button" style="background: rgba(0,0,0,0.6); border: none; color: #EF4444; cursor: pointer; padding: 2px 6px; border-radius:4px; font-size: 0.75rem;" onclick="deleteEvolutionPhotoUI('${p.id}')">
            Excluir
          </button>
        </div>
      </div>
    `).join("");
  }

  window.deleteEvolutionPhotoUI = function (photoId) {
    UniFitEvolution.deleteEvolutionPhoto(photoId);
    showUniFitToast("Fotografia removida.", "green");
    renderEvolutionPhotosGallery();
  };

  window.handleUploadEvolutionPhoto = function (e) {
    if (!UniFitSubscription.hasFeatureAccess("photo_gallery")) {
      showUniFitToast("Galeria de fotos disponível no Pro Elite (Demo). Ative gratuitamente no Sandbox para testar!", "yellow");
      openCheckoutModal("pro_elite");
      e.target.value = "";
      return;
    }

    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      showUniFitToast("A imagem deve ter no máximo 2MB.", "red");
      e.target.value = "";
      return;
    }

    const reader = new FileReader();
    reader.onload = function (evt) {
      UniFitEvolution.addEvolutionPhoto(evt.target.result, "Registro Corporal");
      showUniFitToast("Foto de evolução salva com privacidade!", "green");
      renderEvolutionPhotosGallery();
      e.target.value = "";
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

    // Histórico de PRs
    const prHistoryList = document.getElementById("gamification-pr-history-list");
    if (prHistoryList) {
      const prHistory = UniFitGamification.getPRHistory();
      if (prHistory.length === 0) {
        prHistoryList.innerHTML = `<p style="color:#9CA3AF; font-size:0.88rem; margin:0;">Nenhum recorde pessoal registrado ainda.</p>`;
      } else {
        prHistoryList.innerHTML = prHistory.slice(0, 12).map(pr => `
          <div style="display:flex; justify-content:space-between; align-items:center; padding:0.75rem 1rem; background:rgba(30,41,59,0.5); border-radius:10px; border:1px solid var(--border-color);">
            <div>
              <strong style="color:#FFFFFF;">🏆 ${pr.exerciseName}</strong>
              <div style="font-size:0.78rem; color:#9CA3AF;">${new Date(pr.date + "T00:00:00").toLocaleDateString("pt-BR")}${pr.previousWeightKg ? ` • Anterior: ${pr.previousWeightKg} kg` : ''}</div>
            </div>
            <span class="badge badge-green">${pr.weightKg} kg × ${pr.reps} reps</span>
          </div>
        `).join("");
      }
    }
  }

  // ==========================================================================
  // ONBOARDING WIZARD COMPLETO (8 PASSOS GUIADOS)
  // ==========================================================================
  let currentStep = 1;
  const onboardingData = {
    name: "", email: "", password: "",
    age: 26, gender: "Masculino", height: 175, weight: 72,
    experience: "Intermediário", goal: "Hipertrofia", division: "upper_lower",
    volume: "medio", daysPerWeek: 4, timePerWorkout: 60, location: "Academia",
    equipments: ["Barra", "Halteres", "Máquina", "Polia", "Peso Corporal"],
    priorities: [], injuries: ["Nenhuma"]
  };

  function prepareOnboardingModalUI() {
    currentStep = 1;
    document.querySelectorAll(".ob-step").forEach((el, idx) => {
      el.style.display = idx === 0 ? "block" : "none";
    });

    const authFieldsBox = document.getElementById("ob-auth-fields-box");
    const isAuth = UniFitAuth.isAuthenticated();
    const user = UniFitAuth.getCurrentUser();

    if (authFieldsBox) {
      authFieldsBox.style.display = isAuth ? "none" : "block";
    }

    if (isAuth && user) {
      if (document.getElementById("ob-name")) document.getElementById("ob-name").value = user.name || "";
      if (document.getElementById("ob-age")) document.getElementById("ob-age").value = user.age || 26;
      if (document.getElementById("ob-gender")) document.getElementById("ob-gender").value = user.gender || "Masculino";
      if (document.getElementById("ob-height")) document.getElementById("ob-height").value = user.height || 175;
      if (document.getElementById("ob-weight")) document.getElementById("ob-weight").value = user.weight || 72;
    } else {
      if (document.getElementById("ob-name")) document.getElementById("ob-name").value = "";
      if (document.getElementById("ob-email")) document.getElementById("ob-email").value = "";
      if (document.getElementById("ob-password")) document.getElementById("ob-password").value = "";
    }
  }

  window.nextStep = function (step) {
    if (step === 1) {
      const nameVal = (document.getElementById("ob-name")?.value || "").trim();
      if (nameVal.length < 2) {
        showUniFitToast("Informe seu nome completo (mínimo 2 caracteres).", "red");
        return;
      }
      onboardingData.name = nameVal;
      onboardingData.age = parseInt(document.getElementById("ob-age")?.value) || 26;
      onboardingData.gender = document.getElementById("ob-gender")?.value || "Masculino";
      onboardingData.height = parseFloat(document.getElementById("ob-height")?.value) || 175;
      onboardingData.weight = parseFloat(document.getElementById("ob-weight")?.value) || 72;

      if (!UniFitAuth.isAuthenticated()) {
        const emailVal = (document.getElementById("ob-email")?.value || "").trim().toLowerCase();
        const passVal = document.getElementById("ob-password")?.value || "";

        if (!emailVal || (window.UniFitValidators && !window.UniFitValidators.isValidEmail(emailVal))) {
          showUniFitToast("Informe um e-mail válido para criar sua conta.", "red");
          return;
        }
        if (UniFitAuth.isEmailRegistered(emailVal)) {
          showUniFitToast("Este e-mail já está cadastrado. Faça login ou use outro e-mail.", "red");
          return;
        }
        if (!passVal || passVal.length < 6) {
          showUniFitToast("Crie uma senha com pelo menos 6 caracteres.", "red");
          return;
        }
        onboardingData.email = emailVal;
        onboardingData.password = passVal;
      }
    }

    if (step === 6) {
      const selectedEquips = [];
      document.querySelectorAll("#ob-equipments-grid input[type='checkbox']:checked").forEach(c => {
        selectedEquips.push(c.value);
      });
      onboardingData.equipments = selectedEquips.length > 0 ? selectedEquips : ["Peso Corporal"];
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

  window.submitOnboarding = async function () {
    const selectedInjuries = [];
    document.querySelectorAll("#ob-injuries-grid input[type='checkbox']:checked").forEach(c => {
      selectedInjuries.push(c.value);
    });
    onboardingData.injuries = selectedInjuries.length > 0 ? selectedInjuries : ["Nenhuma"];

    try {
      if (UniFitAuth.isAuthenticated()) {
        UniFitAuth.updateUserProfile(onboardingData);
        showUniFitToast("🎉 Perfil atualizado e nova ficha calculada!", "green");
      } else {
        await UniFitAuth.register(onboardingData, onboardingData.password, false);
        showUniFitToast("🎉 Conta criada e ficha personalizada gerada com sucesso!", "green");
      }
      closeModal("onboarding-modal");
      updateNavbarAuthUI();
      showSection("dashboard-section");
    } catch (err) {
      showUniFitToast(err.message || "Erro ao gerar ficha.", "red");
    }
  };

  // ==========================================================================
  // BIBLIOTECA DE EXERCÍCIOS
  // ==========================================================================
  let activeCategoryFilter = "Todos";
  let lastOpenedDetailExerciseId = null;

  function renderExerciseBank() {
    const grid = document.getElementById("exercise-bank-grid");
    if (!grid) return;

    const query = (document.getElementById("ex-search-input")?.value || "").toLowerCase().trim();
    const equipFilter = document.getElementById("ex-equip-filter")?.value || "Todos";
    const levelFilter = document.getElementById("ex-level-filter")?.value || "Todos";

    let items = (window.UniFitExerciseService ? window.UniFitExerciseService.getAll() : window.EXERCISES_DATABASE) || [];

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
      items = items.filter(ex =>
        (ex.name || "").toLowerCase().includes(query) ||
        (ex.category || "").toLowerCase().includes(query) ||
        (ex.musclesWorkedList && ex.musclesWorkedList.some(m => m.toLowerCase().includes(query)))
      );
    }

    if (items.length === 0) {
      grid.innerHTML = `<div class="glass-panel" style="grid-column:1/-1; padding:2rem; text-align:center; color:#9CA3AF;">Nenhum exercício encontrado com os filtros atuais.</div>`;
      return;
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
    document.querySelectorAll(".cat-filter-btn").forEach(b => {
      b.classList.remove("btn-primary");
      b.classList.add("btn-secondary");
    });
    btnElement.classList.remove("btn-secondary");
    btnElement.classList.add("btn-primary");
    renderExerciseBank();
  };

  window.openExerciseDetailModal = function (exId) {
    const ex = window.UniFitExerciseService ? window.UniFitExerciseService.getById(exId) : null;
    if (!ex) return;

    lastOpenedDetailExerciseId = ex.id;
    document.getElementById("ex-modal-title").innerText = ex.name;
    document.getElementById("ex-modal-category").innerText = ex.category;
    const notesEl = document.getElementById("ex-modal-notes");
    if (notesEl) notesEl.innerText = ex.notes || "Exercício catalogado na base técnica UniFit.";

    document.getElementById("ex-modal-visual").innerHTML = ex.svgIllustration || "";
    document.getElementById("ex-modal-breathing").innerText = ex.breathing || "Respiração constante durante a execução.";

    const primaryEl = document.getElementById("ex-modal-primary-muscles");
    if (primaryEl) primaryEl.innerText = ex.musclesWorkedList ? ex.musclesWorkedList.join(", ") : ex.category;

    const secEl = document.getElementById("ex-modal-secondary-muscles");
    if (secEl) secEl.innerText = (ex.secondaryMuscles && ex.secondaryMuscles.length > 0) ? ex.secondaryMuscles.join(", ") : "Estabilizadores gerais";

    const prescEl = document.getElementById("ex-modal-prescription");
    if (prescEl) {
      prescEl.innerText = `${ex.recommendedSets || 3} séries × ${ex.recommendedReps || '8-12'} reps | Desc: ${ex.recommendedRestSeconds || 60}s | Equip: ${ex.equipment}`;
    }

    document.getElementById("ex-modal-instructions").innerHTML = ex.instructions ? ex.instructions.map(i => `<li>${i}</li>`).join("") : "";
    document.getElementById("ex-modal-mistakes").innerHTML = ex.commonMistakes ? ex.commonMistakes.map(m => `<li>${m}</li>`).join("") : "";

    const altsContainer = document.getElementById("ex-modal-alternatives-list");
    if (altsContainer) {
      if (ex.alternatives && ex.alternatives.length > 0) {
        altsContainer.innerHTML = ex.alternatives.map(alt => `
          <button class="btn btn-secondary btn-sm" onclick="openExerciseDetailModal('${alt.id}')">🔄 ${alt.name}</button>
        `).join("");
      } else {
        altsContainer.innerHTML = "<span style='font-size:0.85rem; color:#9CA3AF;'>Use o botão Substituição Inteligente no Montador para ver todas as alternativas.</span>";
      }
    }

    openModal("exercise-detail-modal");
  };

  window.addOpenedDetailExerciseToBuilder = function () {
    if (!lastOpenedDetailExerciseId) return;
    if (!UniFitAuth.isAuthenticated()) {
      closeModal("exercise-detail-modal");
      showSection("workout-builder-section");
      return;
    }
    addExerciseToBuilder(lastOpenedDetailExerciseId);
    closeModal("exercise-detail-modal");
    showSection("workout-builder-section");
  };

  // ==========================================================================
  // PERFIL DO USUÁRIO, LIMITAÇÕES & ASSINATURA
  // ==========================================================================
  function renderProfileSection() {
    const user = UniFitAuth.getCurrentUser();
    if (!user) return;

    document.getElementById("profile-name").value = user.name || "";
    document.getElementById("profile-age").value = user.age || 26;
    document.getElementById("profile-gender").value = user.gender || "Masculino";
    document.getElementById("profile-height").value = user.height || 175;
    document.getElementById("profile-weight").value = user.weight || 72;
    document.getElementById("profile-goal").value = user.goal || "Hipertrofia";
    document.getElementById("profile-exp").value = user.experience || "Intermediário";

    if (document.getElementById("profile-division")) document.getElementById("profile-division").value = user.division || "upper_lower";
    if (document.getElementById("profile-volume")) document.getElementById("profile-volume").value = user.volume || "medio";
    if (document.getElementById("profile-days")) document.getElementById("profile-days").value = String(user.daysPerWeek || 4);
    if (document.getElementById("profile-time")) document.getElementById("profile-time").value = String(user.timePerWorkout || 60);
    if (document.getElementById("profile-location")) document.getElementById("profile-location").value = user.location || "Academia";

    const sub = UniFitSubscription.getCurrentSubscription();
    document.getElementById("profile-plan-name").innerText = `${sub.planName}`;
    const subDescEl = document.getElementById("profile-plan-status-desc");
    if (subDescEl) {
      subDescEl.innerText = `Status: ${sub.status === 'cancelled' ? 'Cancelado (Gratuito ativo)' : sub.status === 'expired' ? 'Expirado' : 'Ativo'} • ${sub.isDemo ? 'Ambiente Sandbox / Sem cobrança real' : 'Plano Gratuito padrão'} • Validade: ${sub.renewsAt || '-'}`;
    }

    const cancelBtn = document.getElementById("btn-cancel-sub");
    if (cancelBtn) {
      cancelBtn.style.display = sub.planId !== "free" && sub.status !== "cancelled" ? "inline-flex" : "none";
    }

    const txBox = document.getElementById("profile-transactions-list");
    if (txBox) {
      const txs = UniFitSubscription.getTransactions();
      if (txs.length === 0) {
        txBox.innerHTML = `<em>Nenhuma transação sandbox registrada nesta conta.</em>`;
      } else {
        txBox.innerHTML = `<strong>Histórico Sandbox:</strong><br>` + txs.slice(0, 4).map(t =>
          `• ${new Date(t.date).toLocaleDateString("pt-BR")} — ${t.planName} (${t.status})`
        ).join("<br>");
      }
    }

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

    const equipContainer = document.getElementById("profile-equipments-checkboxes");
    if (equipContainer) {
      const userEquips = Array.isArray(user.equipments) ? user.equipments : UniFitAlgorithm.SUPPORTED_EQUIPMENTS;
      equipContainer.innerHTML = UniFitAlgorithm.SUPPORTED_EQUIPMENTS.map(eq => {
        const checked = userEquips.includes(eq);
        return `
          <label class="injury-checkbox-card ${checked ? 'selected' : ''}">
            <input type="checkbox" value="${eq}" ${checked ? 'checked' : ''} onchange="this.closest('.injury-checkbox-card').classList.toggle('selected', this.checked)">
            <span>${eq}</span>
          </label>
        `;
      }).join("");
    }

    const prioContainer = document.getElementById("profile-priorities-checkboxes");
    if (prioContainer) {
      const prioGroups = ["Peito", "Costas", "Pernas", "Posterior", "Glúteos", "Ombros", "Bíceps", "Tríceps", "Abdômen"];
      const userPrios = Array.isArray(user.priorities) ? user.priorities : [];
      prioContainer.innerHTML = prioGroups.map(grp => {
        const checked = userPrios.includes(grp);
        return `
          <label class="injury-checkbox-card ${checked ? 'selected' : ''}">
            <input type="checkbox" value="${grp}" ${checked ? 'checked' : ''} onchange="this.closest('.injury-checkbox-card').classList.toggle('selected', this.checked)">
            <span>${grp}</span>
          </label>
        `;
      }).join("");
    }

    const avoidedContainer = document.getElementById("profile-avoided-checkboxes");
    if (avoidedContainer) {
      const allEx = (window.UniFitExerciseService ? window.UniFitExerciseService.getAll() : window.EXERCISES_DATABASE) || [];
      const avoidedIds = Array.isArray(user.avoidedExercises) ? user.avoidedExercises : [];
      avoidedContainer.innerHTML = allEx.map(ex => {
        const checked = avoidedIds.includes(ex.id);
        return `
          <label class="injury-checkbox-card ${checked ? 'selected' : ''}" style="font-size:0.78rem; padding:0.45rem 0.6rem;">
            <input type="checkbox" value="${ex.id}" ${checked ? 'checked' : ''} onchange="this.closest('.injury-checkbox-card').classList.toggle('selected', this.checked)">
            <span>${ex.name}</span>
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

  function collectCheckedValues(selector) {
    return Array.from(document.querySelectorAll(`${selector} input[type='checkbox']:checked`)).map(c => c.value);
  }

  function collectProfileConstraintPreferences() {
    const selectedInjuries = collectCheckedValues("#profile-injuries-checkboxes");
    const selectedEquipments = collectCheckedValues("#profile-equipments-checkboxes");
    const selectedPriorities = collectCheckedValues("#profile-priorities-checkboxes");
    const selectedAvoided = collectCheckedValues("#profile-avoided-checkboxes");

    return {
      injuries: selectedInjuries.length > 0 ? selectedInjuries : ["Nenhuma"],
      equipments: selectedEquipments.length > 0 ? selectedEquipments : ["Peso Corporal"],
      priorities: selectedPriorities,
      avoidedExercises: selectedAvoided
    };
  }

  window.handleSaveProfileInjuries = function () {
    UniFitAuth.updateUserProfile(collectProfileConstraintPreferences());

    showUniFitToast("Restrições, equipamentos, prioridades e exercícios evitados salvos! Ficha reajustada.", "green");
    renderDashboard();
  };

  window.handleUpdateProfileForm = function (e) {
    e.preventDefault();
    const updated = {
      name: document.getElementById("profile-name").value,
      age: parseInt(document.getElementById("profile-age").value) || 26,
      gender: document.getElementById("profile-gender").value,
      height: parseFloat(document.getElementById("profile-height").value) || 175,
      weight: parseFloat(document.getElementById("profile-weight").value) || 72,
      goal: document.getElementById("profile-goal").value,
      experience: document.getElementById("profile-exp").value,
      division: document.getElementById("profile-division")?.value || "upper_lower",
      volume: document.getElementById("profile-volume")?.value || "medio",
      daysPerWeek: parseInt(document.getElementById("profile-days")?.value) || 4,
      timePerWorkout: parseInt(document.getElementById("profile-time")?.value) || 60,
      location: document.getElementById("profile-location")?.value || "Academia",
      ...collectProfileConstraintPreferences()
    };

    UniFitAuth.updateUserProfile(updated);
    updateNavbarAuthUI();
    showUniFitToast("Perfil atualizado e ficha recalculada com sucesso!", "green");
    renderDashboard();
  };

  window.handleCancelSubscription = function () {
    if (!confirm("Deseja cancelar sua assinatura demonstração e retornar ao plano Gratuito?")) return;
    UniFitSubscription.cancelSubscription();
    showUniFitToast("Assinatura cancelada. Plano Gratuito ativo.", "yellow");
    renderProfileSection();
  };

  // ==========================================================================
  // ASSINATURA & CHECKOUT (MODO DEMONSTRAÇÃO TRANSPARENTE)
  // ==========================================================================
  let selectedPlanCheckout = "pro_elite";

  window.openCheckoutModal = function (planId) {
    if (!UniFitAuth.isAuthenticated()) {
      showUniFitToast("Faça login ou crie sua conta antes de testar planos.", "yellow");
      window.location.href = "login.html";
      return;
    }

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
    if (navigator.clipboard) {
      navigator.clipboard.writeText(code).then(() => {
        showUniFitToast("Código Pix Sandbox (Simulado) copiado!", "green");
      });
    }
  };

  window.confirmPaymentCheckout = function (method = "Pix") {
    try {
      UniFitSubscription.confirmSubscriptionDemo(selectedPlanCheckout, method);
      closeModal("checkout-modal");
      showUniFitToast("🎉 Ativação Sandbox (Demonstração) concluída sem cobrança real!", "green");
      renderProfileSection();
    } catch (err) {
      showUniFitToast(err.message, "red");
    }
  };

  // ==========================================================================
  // AUTH MODAL SUBMIT
  // ==========================================================================
  window.handleAuthSubmit = async function (e) {
    e.preventDefault();
    const email = document.getElementById("auth-email").value;
    const pass = document.getElementById("auth-password").value;

    try {
      await UniFitAuth.login(email, pass);
      closeModal("auth-modal");
      updateNavbarAuthUI();
      showUniFitToast("Login realizado com sucesso!", "green");
      showSection("dashboard-section");
    } catch (err) {
      showUniFitToast(err.message, "red");
    }
  };

  // ==========================================================================
  // PAINEL ADMINISTRATIVO REAL & CRUD DE EXERCÍCIOS
  // ==========================================================================
  window.switchAdminTab = function (tabName) {
    document.querySelectorAll(".admin-tab-btn").forEach(b => b.classList.remove("active"));
    document.querySelectorAll(".admin-tab-content").forEach(c => c.classList.remove("active"));

    const btn = document.querySelector(`.admin-tab-btn[onclick*='${tabName}']`);
    const content = document.getElementById(`admin-tab-${tabName}`);

    if (btn) btn.classList.add("active");
    if (content) content.classList.add("active");
  };

  window.renderAdminPanel = function () {
    if (!UniFitAdmin.isAdminAuthorized()) return;

    const metrics = UniFitAdmin.getAdminMetrics();
    if (!metrics) return;

    document.getElementById("admin-stat-users").innerText = metrics.totalUsers.toLocaleString("pt-BR");
    const subUsersEl = document.getElementById("admin-stat-users-sub");
    if (subUsersEl) subUsersEl.innerText = `${metrics.activeUsers} ativos • ${metrics.inactiveUsers} inativos`;

    const newUsersEl = document.getElementById("admin-stat-new-users");
    if (newUsersEl) newUsersEl.innerText = metrics.newRegistrations7d;

    document.getElementById("admin-stat-active").innerText = metrics.totalWorkoutsCompleted.toLocaleString("pt-BR");

    const plansEl = document.getElementById("admin-stat-plans");
    if (plansEl) plansEl.innerText = `${metrics.activePaidOrDemoPlans} planos`;

    document.getElementById("admin-stat-revenue").innerText = metrics.revenueText;

    const search = document.getElementById("admin-user-search")?.value || "";
    const statusFilter = document.getElementById("admin-user-status-filter")?.value || "Todos";
    const planFilter = document.getElementById("admin-user-plan-filter")?.value || "Todos";

    const users = UniFitAdmin.getRealUsers(search, statusFilter, planFilter);
    const tbody = document.getElementById("admin-users-tbody");
    if (tbody) {
      if (users.length === 0) {
        tbody.innerHTML = `<tr><td colspan="6" style="text-align:center; color:#9CA3AF; padding:1.5rem;">Nenhum usuário encontrado com os filtros atuais.</td></tr>`;
      } else {
        tbody.innerHTML = users.map(u => `
          <tr>
            <td style="font-weight:600; color:#FFFFFF;">${u.name} ${u.role === 'admin' ? '<span class="badge badge-gray" style="font-size:0.65rem;">ADMIN</span>' : ''}</td>
            <td>${u.email}</td>
            <td><span class="badge badge-green">${u.planName}</span></td>
            <td>${u.workoutsCount}</td>
            <td><span class="badge ${u.status === 'Ativo' ? 'badge-green' : 'badge-gray'}">${u.status}</span></td>
            <td style="display:flex; gap:0.4rem; flex-wrap:wrap;">
              <button class="btn btn-secondary btn-sm" onclick="openAdminUserDetailModal('${u.email}')">Ver Perfil</button>
              <button class="btn btn-secondary btn-sm" onclick="handleToggleAdminUserStatus('${u.email}')">Alternar Status</button>
            </td>
          </tr>
        `).join("");
      }
    }

    const exTbody = document.getElementById("admin-exercises-tbody");
    const db = (window.UniFitExerciseService ? window.UniFitExerciseService.getAll() : window.EXERCISES_DATABASE) || [];
    if (exTbody) {
      exTbody.innerHTML = db.map(ex => `
        <tr>
          <td style="font-weight:600; color:#FFFFFF;">${ex.name}</td>
          <td><span class="badge badge-green">${ex.category}</span></td>
          <td>${ex.equipment}</td>
          <td>${ex.level}</td>
          <td style="display:flex; gap:0.4rem;">
            <button class="btn btn-secondary btn-sm" onclick="openAdminExerciseModal('${ex.id}')"><i class="fa-solid fa-pen"></i> Editar</button>
            <button class="btn btn-secondary btn-sm" style="color:#EF4444;" onclick="handleAdminDeleteExercise('${ex.id}')"><i class="fa-solid fa-trash"></i></button>
          </td>
        </tr>
      `).join("");
    }
  };

  window.handleToggleAdminUserStatus = function (userEmail) {
    if (UniFitAdmin.toggleUserStatus(userEmail)) {
      showUniFitToast("Status da conta atualizado.", "green");
      renderAdminPanel();
    }
  };

  window.openAdminUserDetailModal = function (userEmail) {
    const u = UniFitAdmin.getUserByEmail(userEmail);
    if (!u) return;
    document.getElementById("admin-usr-name").innerText = u.name;
    document.getElementById("admin-usr-email").innerText = u.email;
    document.getElementById("admin-usr-details-body").innerHTML = `
      <div><strong>Função:</strong> ${u.role}</div>
      <div><strong>Status:</strong> ${u.status}</div>
      <div><strong>Plano:</strong> ${u.planName}</div>
      <div><strong>Nível & XP:</strong> Nível ${u.level} (${u.xp} XP)</div>
      <div><strong>Treinos Concluídos:</strong> ${u.workoutsCount}</div>
      <div><strong>Objetivo / Experiência:</strong> ${u.goal} • ${u.experience}</div>
      <div><strong>Biometria:</strong> ${u.age} anos, ${u.weight} kg, ${u.height} cm</div>
      <div><strong>Limitações:</strong> ${(u.injuries || ["Nenhuma"]).join(", ")}</div>
      <div><strong>Cadastro em:</strong> ${new Date(u.createdAt).toLocaleDateString("pt-BR")}</div>
    `;
    openModal("admin-user-detail-modal");
  };

  window.openAdminExerciseModal = function (exId = null) {
    if (!UniFitAdmin.isAdminAuthorized()) return;
    const titleEl = document.getElementById("admin-ex-modal-title");
    if (exId) {
      const ex = window.UniFitExerciseService.getById(exId);
      if (!ex) return;
      titleEl.innerText = "Editar Exercício";
      document.getElementById("admin-ex-id").value = ex.id;
      document.getElementById("admin-ex-name").value = ex.name;
      document.getElementById("admin-ex-category").value = ex.category;
      document.getElementById("admin-ex-equipment").value = ex.equipment;
      document.getElementById("admin-ex-level").value = ex.level;
      document.getElementById("admin-ex-sets").value = ex.recommendedSets || 3;
      document.getElementById("admin-ex-reps").value = ex.recommendedReps || "8-12";
      document.getElementById("admin-ex-rest").value = ex.recommendedRestSeconds || 60;
      document.getElementById("admin-ex-secondary").value = (ex.secondaryMuscles || []).join(", ");
      document.getElementById("admin-ex-notes").value = ex.notes || "";
      document.getElementById("admin-ex-instructions").value = (ex.instructions || []).join("\n");
    } else {
      titleEl.innerText = "Cadastrar Novo Exercício";
      document.getElementById("admin-ex-id").value = "";
      document.getElementById("admin-ex-name").value = "";
      document.getElementById("admin-ex-secondary").value = "";
      document.getElementById("admin-ex-notes").value = "";
      document.getElementById("admin-ex-instructions").value = "";
    }
    openModal("admin-exercise-modal");
  };

  window.handleAdminSaveExercise = function (e) {
    e.preventDefault();
    const data = {
      id: document.getElementById("admin-ex-id").value,
      name: document.getElementById("admin-ex-name").value,
      category: document.getElementById("admin-ex-category").value,
      equipment: document.getElementById("admin-ex-equipment").value,
      level: document.getElementById("admin-ex-level").value,
      recommendedSets: document.getElementById("admin-ex-sets").value,
      recommendedReps: document.getElementById("admin-ex-reps").value,
      recommendedRestSeconds: document.getElementById("admin-ex-rest").value,
      secondaryMuscles: document.getElementById("admin-ex-secondary").value,
      notes: document.getElementById("admin-ex-notes").value,
      instructionsText: document.getElementById("admin-ex-instructions").value
    };
    UniFitAdmin.saveExerciseAdmin(data);
    closeModal("admin-exercise-modal");
    renderAdminPanel();
  };

  window.handleAdminDeleteExercise = function (exId) {
    if (!confirm("Remover este exercício permanentemente do catálogo?")) return;
    UniFitAdmin.deleteExerciseAdmin(exId);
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
      const safeText = userText.replace(/</g, "&lt;").replace(/>/g, "&gt;");
      msgContainer.innerHTML += `
        <div class="chat-bubble chat-bubble-user">${safeText}</div>
      `;

      const aiReply = UniFitAIAssistant.getResponse(userText);

      setTimeout(() => {
        msgContainer.innerHTML += `
          <div class="chat-bubble chat-bubble-ai">${aiReply.replace(/\n/g, "<br/>").replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>").replace(/\*(.*?)\*/g, "<em>$1</em>")}</div>
        `;
        msgContainer.scrollTop = msgContainer.scrollHeight;
      }, 250);
    }
  };

  window.sendQuickAIQuery = function (queryText) {
    const input = document.getElementById("ai-chat-input");
    if (input) {
      input.value = queryText;
      sendAIChatMessage();
    }
  };

  // 4. Inicialização de Roteamento Seguro na Abertura da Página
  updateNavbarAuthUI();

  const appUrlParams = new URLSearchParams(window.location.search);
  const hashSection = window.location.hash ? window.location.hash.replace("#", "") : "";

  if (appUrlParams.get("action") === "onboarding") {
    showSection("landing-section");
    setTimeout(() => {
      openModal("onboarding-modal");
    }, 250);
  } else if (hashSection && document.getElementById(hashSection)) {
    // Respeita a seção solicitada na URL (submete ao Route Guard se protegida!)
    showSection(hashSection);
  } else if (UniFitAuth.isAuthenticated()) {
    showSection("dashboard-section");
  } else {
    showSection("landing-section");
  }

  window.addEventListener("hashchange", () => {
    const newHash = window.location.hash ? window.location.hash.replace("#", "") : "";
    if (newHash && document.getElementById(newHash)) {
      showSection(newHash);
    }
  });
});
