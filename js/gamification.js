/* ==========================================================================
   UNIFIT GAMIFICATION & NOTIFICATION ENGINE v5.2
   - Sistema de Níveis, XP sem duplicação e histórico de recompensas
   - Missões semanais reais com recompensa única por semana
   - Conquistas desbloqueáveis por critérios verificados
   - Histórico completo de Recordes Pessoais (PRs)
   - Central de Notificações por usuário
   ========================================================================== */

class UniFitGamification {
  static getGamificationData() {
    if (window.UniFitStorage) {
      return window.UniFitStorage.get("unifit_gamification", {
        xp: 0,
        streakDays: 0,
        maxStreakDays: 0,
        unlockedBadges: [],
        badgeUnlockDates: {},
        processedWorkoutIds: [],
        rewardedMissions: []
      });
    }
    return { xp: 0, streakDays: 0, unlockedBadges: [], badgeUnlockDates: {}, processedWorkoutIds: [], rewardedMissions: [] };
  }

  static saveGamificationData(data) {
    if (window.UniFitStorage) {
      window.UniFitStorage.set("unifit_gamification", data);
    }
  }

  static addXP(amount, activityId = null) {
    if (amount <= 0) return this.getGamificationData();

    const data = this.getGamificationData();

    if (activityId) {
      data.processedWorkoutIds = data.processedWorkoutIds || [];
      if (data.processedWorkoutIds.includes(activityId)) {
        return data;
      }
      data.processedWorkoutIds.push(activityId);
    }

    const oldLevel = this.calculateLevel(data.xp).level;
    data.xp += amount;
    const newLevel = this.calculateLevel(data.xp).level;

    this.saveGamificationData(data);

    if (newLevel > oldLevel) {
      if (window.showUniFitToast) {
        window.showUniFitToast(`🎉 PARABÉNS! VOCÊ SUBIU PARA O NÍVEL ${newLevel}!`, "green");
      }
      UniFitNotificationManager.addNotification(
        "Novo Nível Alcançado!",
        `Você subiu para o Nível ${newLevel} no UniFit! Mantenha a constância e a técnica.`,
        "level"
      );
    } else if (window.showUniFitToast) {
      window.showUniFitToast(`+${amount} XP Ganhos no UniFit!`, "green");
    }

    this.recalculateStreaks();
    this.checkBadgesUnlock();
    this.checkWeeklyMissionsRewards();
    return this.getGamificationData();
  }

  static calculateLevel(xp) {
    const safeXp = Math.max(0, parseInt(xp) || 0);
    const xpPerLevel = 250;
    const level = Math.floor(safeXp / xpPerLevel) + 1;
    const currentLevelXp = safeXp % xpPerLevel;
    const nextLevelXp = xpPerLevel;
    const percentage = Math.min(100, Math.round((currentLevelXp / nextLevelXp) * 100));

    let title = "Iniciante Consciente";
    if (level >= 3) title = "Praticante Dedicado";
    if (level >= 6) title = "Bronze Consistente";
    if (level >= 10) title = "Prata Disciplinado";
    if (level >= 18) title = "Ouro Mestre de Sobrecarga";
    if (level >= 30) title = "Elite Fisiológica";
    if (level >= 50) title = "Lenda da Longevidade";

    return { level, currentLevelXp, nextLevelXp, percentage, title };
  }

  static recalculateStreaks() {
    const history = window.UniFitStorage ? window.UniFitStorage.get("unifit_history", []) : [];
    const data = this.getGamificationData();
    if (history.length === 0) {
      data.streakDays = 0;
      this.saveGamificationData(data);
      return 0;
    }

    const dates = [...new Set(history.map(h => h.date))].sort().reverse();
    if (dates.length === 0) return 0;

    const todayStr = new Date().toISOString().split("T")[0];
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().split("T")[0];

    let streak = 0;
    let expectedDate = new Date(dates[0] + "T00:00:00");

    if (dates[0] === todayStr || dates[0] === yesterdayStr) {
      streak = 1;
      for (let i = 1; i < dates.length; i++) {
        const prev = new Date(dates[i] + "T00:00:00");
        const diffDays = Math.round((expectedDate - prev) / (1000 * 3600 * 24));
        if (diffDays <= 2) {
          streak++;
          expectedDate = prev;
        } else {
          break;
        }
      }
    }

    data.streakDays = streak;
    data.maxStreakDays = Math.max(data.maxStreakDays || 0, streak);
    this.saveGamificationData(data);
    return streak;
  }

  static getWeekMondayKey() {
    const now = new Date();
    const dayOfWeek = now.getDay();
    const distanceToMonday = (dayOfWeek + 6) % 7;
    const monday = new Date(now);
    monday.setDate(now.getDate() - distanceToMonday);
    monday.setHours(0, 0, 0, 0);
    return monday.toISOString().split("T")[0];
  }

  static getWeeklyMissions() {
    const history = window.UniFitStorage ? window.UniFitStorage.get("unifit_history", []) : [];
    const mondayStr = this.getWeekMondayKey();
    const monday = new Date(mondayStr + "T00:00:00");

    const workoutsThisWeek = history.filter(h => new Date(h.date + "T00:00:00") >= monday);
    const completedCount = workoutsThisWeek.length;
    const tonnageThisWeek = workoutsThisWeek.reduce((acc, h) => acc + (h.totalTonnageKg || 0), 0);

    const prHistory = window.UniFitStorage ? window.UniFitStorage.get("unifit_pr_history", []) : [];
    const prsThisWeek = prHistory.filter(p => new Date(p.date + "T00:00:00") >= monday).length;

    return [
      {
        id: "mission_3_workouts",
        weekKey: `${mondayStr}_mission_3_workouts`,
        title: "Consistência Semanal",
        desc: "Complete 3 treinos nesta semana respeitando o descanso",
        xpReward: 150,
        current: Math.min(3, completedCount),
        target: 3,
        completed: completedCount >= 3
      },
      {
        id: "mission_8k_tonnage",
        weekKey: `${mondayStr}_mission_8k_tonnage`,
        title: "Volume Consciente",
        desc: "Movimente 8.000 kg acumulados nesta semana",
        xpReward: 200,
        current: Math.min(8000, tonnageThisWeek),
        target: 8000,
        completed: tonnageThisWeek >= 8000
      },
      {
        id: "mission_first_pr",
        weekKey: `${mondayStr}_mission_first_pr`,
        title: "Evolução de Carga",
        desc: "Conquiste um Recorde Pessoal (PR) nesta semana",
        xpReward: 180,
        current: Math.min(1, prsThisWeek),
        target: 1,
        completed: prsThisWeek >= 1
      }
    ];
  }

  static checkWeeklyMissionsRewards() {
    const missions = this.getWeeklyMissions();
    const data = this.getGamificationData();
    data.rewardedMissions = data.rewardedMissions || [];

    let bonusXp = 0;
    missions.forEach(m => {
      if (m.completed && !data.rewardedMissions.includes(m.weekKey)) {
        data.rewardedMissions.push(m.weekKey);
        bonusXp += m.xpReward;
        UniFitNotificationManager.addNotification(
          "Missão Semanal Concluída!",
          `Você completou "${m.title}" e ganhou +${m.xpReward} XP!`,
          "mission"
        );
      }
    });

    if (bonusXp > 0) {
      data.xp += bonusXp;
      this.saveGamificationData(data);
      if (window.showUniFitToast) {
        window.showUniFitToast(`🎯 Missão Semanal concluída! +${bonusXp} XP de bônus!`, "green");
      }
    }
  }

  static getPRHistory() {
    return window.UniFitStorage ? window.UniFitStorage.get("unifit_pr_history", []) : [];
  }

  static getAllBadges() {
    return [
      { id: "primeiro_passo", title: "Primeiro Passo", desc: "Concluiu seu 1º treino no UniFit", icon: "🌱" },
      { id: "treinos_5", title: "Ritmo Firme", desc: "Completou 5 treinos com sucesso", icon: "🔥" },
      { id: "treinos_15", title: "Hábito Construído", desc: "Completou 15 sessões registradas", icon: "🧠" },
      { id: "treinos_50", title: "Dedicação de Elite", desc: "50 treinos concluídos no sistema", icon: "⚡" },
      { id: "primeiro_recorde", title: "Superando Limites", desc: "Bateu seu primeiro recorde de carga", icon: "🏆" },
      { id: "streak_7", title: "Consistência de Aço", desc: "Manteve regularidade por 7 períodos", icon: "📅" },
      { id: "volume_10k", title: "Mover Montanhas", desc: "Movimentou mais de 10.000 kg acumulados", icon: "🏋️" },
      { id: "medidas_registradas", title: "Mente Analítica", desc: "Registrou suas medidas corporais", icon: "📏" }
    ];
  }

  static checkBadgesUnlock() {
    const data = this.getGamificationData();
    const history = window.UniFitStorage ? window.UniFitStorage.get("unifit_history", []) : [];
    const prs = window.UniFitStorage ? window.UniFitStorage.get("unifit_personal_records", {}) : {};
    const measurements = window.UniFitStorage ? window.UniFitStorage.get("unifit_measurements", []) : [];

    const workoutsCount = history.length;
    const streakDays = data.streakDays || 0;
    const hasPR = Object.keys(prs).length > 0;
    const totalTonnage = history.reduce((acc, h) => acc + (h.totalTonnageKg || 0), 0);
    const hasMeasurements = measurements.length > 0;

    data.unlockedBadges = data.unlockedBadges || [];
    data.badgeUnlockDates = data.badgeUnlockDates || {};

    const toCheck = [
      { id: "primeiro_passo", condition: workoutsCount >= 1 },
      { id: "treinos_5", condition: workoutsCount >= 5 },
      { id: "treinos_15", condition: workoutsCount >= 15 },
      { id: "treinos_50", condition: workoutsCount >= 50 },
      { id: "primeiro_recorde", condition: hasPR },
      { id: "streak_7", condition: streakDays >= 7 },
      { id: "volume_10k", condition: totalTonnage >= 10000 },
      { id: "medidas_registradas", condition: hasMeasurements }
    ];

    let updated = false;
    toCheck.forEach(item => {
      if (item.condition && !data.unlockedBadges.includes(item.id)) {
        data.unlockedBadges.push(item.id);
        data.badgeUnlockDates[item.id] = new Date().toLocaleDateString("pt-BR");
        updated = true;

        const badgeObj = this.getAllBadges().find(b => b.id === item.id);
        if (badgeObj) {
          if (window.showUniFitToast) {
            window.showUniFitToast(`🏅 CONQUISTA DESBLOQUEADA: ${badgeObj.title}!`, "green");
          }
          UniFitNotificationManager.addNotification(
            "Nova Conquista Desbloqueada!",
            `Você conquistou o emblema "${badgeObj.title}": ${badgeObj.desc}`,
            "badge"
          );
        }
      }
    });

    if (updated) {
      this.saveGamificationData(data);
    }
  }

  static getDailyMotivationalTip() {
    const tips = [
      "A chave do ganho sustentável não é treinar até o esgotamento extremo, mas sim a consistência ao longo dos meses.",
      "O músculo cresce durante o descanso e o sono, quando a síntese proteica se recupera. Priorize 7 a 9 horas de sono.",
      "Técnica e amplitude correta valem mais do que números na barra. Proteja suas articulações.",
      "Hidratação é combustível muscular: beba água antes, durante e após a sua sessão.",
      "Cada repetição bem controlada é um investimento no seu corpo de amanhã."
    ];
    const day = new Date().getDate();
    return tips[day % tips.length];
  }
}

class UniFitNotificationManager {
  static getNotifications() {
    if (window.UniFitStorage) {
      return window.UniFitStorage.get("unifit_notifications", []);
    }
    return [];
  }

  static getUnreadCount() {
    return this.getNotifications().filter(n => !n.read).length;
  }

  static addNotification(title, message, type = "info") {
    const list = this.getNotifications();
    const newNotif = {
      id: "notif_" + Date.now() + "_" + Math.random().toString(36).substring(2, 5),
      title,
      message,
      date: new Date().toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }),
      read: false,
      type
    };

    list.unshift(newNotif);
    if (window.UniFitStorage) {
      window.UniFitStorage.set("unifit_notifications", list.slice(0, 30));
    }
    return newNotif;
  }

  static markAsRead(notifId) {
    const list = this.getNotifications();
    const target = list.find(n => n.id === notifId);
    if (target) {
      target.read = true;
      if (window.UniFitStorage) {
        window.UniFitStorage.set("unifit_notifications", list);
      }
    }
    return list;
  }

  static markAllAsRead() {
    const list = this.getNotifications().map(n => ({ ...n, read: true }));
    if (window.UniFitStorage) {
      window.UniFitStorage.set("unifit_notifications", list);
    }
    return list;
  }
}

window.UniFitGamification = UniFitGamification;
window.UniFitNotificationManager = UniFitNotificationManager;
