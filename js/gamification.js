/* ==========================================================================
   UNIFIT GAMIFICATION & NOTIFICATION ENGINE v5.0
   Sistema de Nível, XP, Missões Semanais Baseadas em Dados Reais, Conquistas,
   Indicadores de Consistência e Mensagens Motivacionais Equilibradas.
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
        processedWorkoutIds: []
      });
    }
    return { xp: 0, streakDays: 0, unlockedBadges: [], badgeUnlockDates: {}, processedWorkoutIds: [] };
  }

  static saveGamificationData(data) {
    if (window.UniFitStorage) {
      window.UniFitStorage.set("unifit_gamification", data);
    }
  }

  static addXP(amount, workoutId = null) {
    if (amount <= 0) return this.getGamificationData();

    const data = this.getGamificationData();

    // Proteção contra duplicação de recompensa pelo mesmo treino
    if (workoutId) {
      data.processedWorkoutIds = data.processedWorkoutIds || [];
      if (data.processedWorkoutIds.includes(workoutId)) {
        return data; // Já processado
      }
      data.processedWorkoutIds.push(workoutId);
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
        `Você subiu para o Nível ${newLevel} no UniFit! Continue focado em consistência e técnica.`,
        "level"
      );
    } else {
      if (window.showUniFitToast) {
        window.showUniFitToast(`+${amount} XP Ganhos no UniFit!`, "green");
      }
    }

    this.recalculateStreaks();
    this.checkBadgesUnlock();
    return data;
  }

  // CÁLCULO DE NÍVEIS COM TÍTULOS E ESCALONAMENTO PROGRESSIVO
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

  // CÁLCULO DE STREAKS BASEADO NAS DATAS REAIS DE TREINO
  static recalculateStreaks() {
    const history = window.UniFitStorage ? window.UniFitStorage.get("unifit_history", []) : [];
    if (history.length === 0) return 0;

    const dates = [...new Set(history.map(h => h.date))].sort().reverse();
    if (dates.length === 0) return 0;

    const todayStr = new Date().toISOString().split("T")[0];
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().split("T")[0];

    // O streak continua se treinou hoje ou ontem
    let streak = 0;
    let expectedDate = new Date(dates[0]);

    if (dates[0] === todayStr || dates[0] === yesterdayStr) {
      streak = 1;
      for (let i = 1; i < dates.length; i++) {
        const prev = new Date(dates[i]);
        const diffDays = Math.round((expectedDate - prev) / (1000 * 3600 * 24));
        if (diffDays <= 2) { // Permite até 1 dia de descanso entre treinos sem quebrar a consistência semanal
          streak++;
          expectedDate = prev;
        } else {
          break;
        }
      }
    }

    const data = this.getGamificationData();
    data.streakDays = streak;
    data.maxStreakDays = Math.max(data.maxStreakDays || 0, streak);
    this.saveGamificationData(data);
    return streak;
  }

  // MISSÕES SEMANAIS COM DADOS REAIS DA SEMANA ATUAL
  static getWeeklyMissions() {
    const history = window.UniFitStorage ? window.UniFitStorage.get("unifit_history", []) : [];
    
    // Obtém data de início da semana (segunda-feira)
    const now = new Date();
    const dayOfWeek = now.getDay();
    const distanceToMonday = (dayOfWeek + 6) % 7;
    const monday = new Date(now);
    monday.setDate(now.getDate() - distanceToMonday);
    monday.setHours(0, 0, 0, 0);

    const workoutsThisWeek = history.filter(h => new Date(h.date + "T00:00:00") >= monday);
    const completedCount = workoutsThisWeek.length;
    const tonnageThisWeek = workoutsThisWeek.reduce((acc, h) => acc + (h.totalTonnageKg || 0), 0);

    const prs = window.UniFitStorage ? window.UniFitStorage.get("unifit_personal_records", {}) : {};
    const prCount = Object.keys(prs).length;

    return [
      {
        id: "mission_3_workouts",
        title: "Consistência Semanal",
        desc: "Complete 3 treinos nesta semana respeitando os dias de descanso",
        xpReward: 150,
        current: Math.min(3, completedCount),
        target: 3,
        completed: completedCount >= 3
      },
      {
        id: "mission_8k_tonnage",
        title: "Volume Consciente",
        desc: "Movimente 8.000 kg acumulados nesta semana",
        xpReward: 200,
        current: Math.min(8000, tonnageThisWeek),
        target: 8000,
        completed: tonnageThisWeek >= 8000
      },
      {
        id: "mission_first_pr",
        title: "Evolução de Carga",
        desc: "Conquiste um Recorde Pessoal (PR) mantendo boa cadência",
        xpReward: 180,
        current: Math.min(1, prCount),
        target: 1,
        completed: prCount >= 1
      }
    ];
  }

  // CATÁLOGO DE CONQUISTAS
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

  // VERIFICAÇÃO AUTOMÁTICA DE CONQUISTAS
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

  // MENSAGEM MOTIVACIONAL DO DIA (CONSCIENTE E EQUILIBRADA)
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

// GERENCIADOR DE NOTIFICAÇÕES
class UniFitNotificationManager {
  static getNotifications() {
    if (window.UniFitStorage) {
      return window.UniFitStorage.get("unifit_notifications", [
        { id: "notif_welcome", title: "Bem-vindo ao UniFit!", message: "Sua plataforma fitness inteligente está configurada. Comece seu treino de hoje!", date: "Hoje", read: false, type: "info" }
      ]);
    }
    return [];
  }

  static addNotification(title, message, type = "info") {
    const list = this.getNotifications();
    const newNotif = {
      id: "notif_" + Date.now(),
      title,
      message,
      date: new Date().toLocaleDateString("pt-BR", { hour: "2-digit", minute: "2-digit" }),
      read: false,
      type
    };

    list.unshift(newNotif);
    if (window.UniFitStorage) {
      window.UniFitStorage.set("unifit_notifications", list);
    }
    return newNotif;
  }
}

window.UniFitGamification = UniFitGamification;
window.UniFitNotificationManager = UniFitNotificationManager;
