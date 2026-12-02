/* ==========================================================================
   UNIFIT INTELLIGENT WORKOUT ALGORITHM v5.2
   Planejamento fisiológico de treinos personalizados considerando idade, peso,
   altura, experiência, objetivo, frequência semanal, duração, local,
   equipamentos disponíveis, prioridades, limitações articulares e volume.
   Suporta todas as 9 divisões oficiais com justificativa técnica transparente.
   ========================================================================== */

class UniFitAlgorithm {
  static SUPPORTED_INJURIES = [
    { id: "Ombros", label: "Dores / Sensibilidade nos Ombros", icon: "⚠️" },
    { id: "Joelhos", label: "Dores / Sensibilidade nos Joelhos", icon: "🦵" },
    { id: "Coluna", label: "Dores na Coluna / Lombar", icon: "🦴" },
    { id: "Cotovelos", label: "Dores nos Cotovelos", icon: "💪" },
    { id: "Punhos", label: "Dores nos Punhos / Mãos", icon: "🖐️" },
    { id: "Quadril", label: "Dores no Quadril", icon: "🏃" },
    { id: "Tornozelos", label: "Dores nos Tornozelos / Pés", icon: "🦶" },
    { id: "Pescoco", label: "Dores no Pescoço / Cervical", icon: "👤" }
  ];

  static SUPPORTED_EQUIPMENTS = [
    "Barra",
    "Halteres",
    "Máquina",
    "Polia",
    "Peso Corporal"
  ];

  static SUPPORTED_VOLUMES = {
    baixo: {
      id: "baixo",
      label: "Volume Baixo",
      shortDesc: "Menor quantidade de séries por grupo muscular (2 a 3 séries por exercício).",
      fullDesc: "Proposta mais enxuta, indicada para quem tem pouco tempo disponível, está começando ou prioriza recuperação rápida.",
      baseSets: 2,
      maxSets: 3,
      weeklySetsTarget: "8 a 10 séries semanais por grupo"
    },
    medio: {
      id: "medio",
      label: "Volume Médio",
      shortDesc: "Quantidade moderada de séries (3 a 4 séries por exercício).",
      fullDesc: "Equilibra estímulo hipertrófico e recuperação muscular. Opção intermediária recomendada para a maioria dos praticantes.",
      baseSets: 3,
      maxSets: 4,
      weeklySetsTarget: "12 a 16 séries semanais por grupo"
    },
    alto: {
      id: "alto",
      label: "Volume Alto",
      shortDesc: "Maior quantidade de séries (4 a 5 séries por exercício).",
      fullDesc: "Exige atenção especial ao sono, nutrição e recuperação individual. Não é automaticamente superior para todos os perfis.",
      baseSets: 4,
      maxSets: 5,
      weeklySetsTarget: "18 a 22 séries semanais por grupo"
    }
  };

  static SUPPORTED_DIVISIONS = {
    full_body: {
      id: "full_body",
      name: "FULL BODY",
      title: "Full Body (Corpo Inteiro)",
      shortDesc: "Trabalha os principais grupos musculares em cada sessão.",
      weeklyPlanText: "Indicado para 2 a 3 sessões semanais em dias alternados.",
      sessionsCount: 3,
      getDefaultDays: (daysPerWeek = 3) => {
        const base = [
          { dayName: "Treino A", title: "Full Body A (Compostos Principais)", focus: ["Peito", "Costas", "Pernas", "Ombros", "Abdômen"] },
          { dayName: "Treino B", title: "Full Body B (Cadeia Posterior e Braços)", focus: ["Posterior", "Glúteos", "Costas", "Peito", "Tríceps", "Bíceps"] },
          { dayName: "Treino C", title: "Full Body C (Equilíbrio e Acessórios)", focus: ["Pernas", "Peito", "Costas", "Ombros", "Panturrilha", "Abdômen"] }
        ];
        const count = Math.max(2, Math.min(3, parseInt(daysPerWeek) || 3));
        return base.slice(0, count);
      }
    },
    upper_lower: {
      id: "upper_lower",
      name: "UPPER / LOWER",
      title: "Upper / Lower (Superiores / Inferiores)",
      shortDesc: "Alterna sessões de membros superiores (Upper) e membros inferiores (Lower).",
      weeklyPlanText: "Organizado geralmente em 4 sessões semanais com 48 a 72h de recuperação por segmento.",
      sessionsCount: 4,
      getDefaultDays: (daysPerWeek = 4) => {
        const base = [
          { dayName: "Treino A", title: "Upper A (Peito, Costas, Ombros e Braços)", focus: ["Peito", "Costas", "Ombros", "Tríceps", "Bíceps"] },
          { dayName: "Treino B", title: "Lower A (Quadríceps, Glúteos e Panturrilhas)", focus: ["Pernas", "Glúteos", "Panturrilha", "Abdômen"] },
          { dayName: "Treino C", title: "Upper B (Costas, Peito e Deltoides)", focus: ["Costas", "Peito", "Ombros", "Bíceps", "Tríceps"] },
          { dayName: "Treino D", title: "Lower B (Posterior, Glúteos e Core)", focus: ["Posterior", "Glúteos", "Pernas", "Panturrilha", "Abdômen"] }
        ];
        const count = Math.max(2, Math.min(4, parseInt(daysPerWeek) || 4));
        return base.slice(0, count);
      }
    },
    ppl: {
      id: "ppl",
      name: "PPL (PUSH / PULL / LEGS)",
      title: "PPL — Push, Pull & Legs",
      shortDesc: "Divide por padrão motor: Empurrar (Peito/Ombro/Tríceps), Puxar (Costas/Bíceps) e Pernas.",
      weeklyPlanText: "Estrutura de 3 dias (ou 6 dias em rotação A/B) para alta especificidade biomecânica.",
      sessionsCount: 3,
      getDefaultDays: (daysPerWeek = 3) => {
        const cycle = [
          { dayName: "Treino A", title: "Push A (Peito, Ombros e Tríceps)", focus: ["Peito", "Ombros", "Tríceps"] },
          { dayName: "Treino B", title: "Pull A (Costas, Bíceps e Abdômen)", focus: ["Costas", "Bíceps", "Abdômen"] },
          { dayName: "Treino C", title: "Legs A (Pernas, Posterior, Glúteos e Panturrilha)", focus: ["Pernas", "Posterior", "Glúteos", "Panturrilha"] },
          { dayName: "Treino D", title: "Push B (Variação Empurrar)", focus: ["Peito", "Ombros", "Tríceps"] },
          { dayName: "Treino E", title: "Pull B (Variação Puxar)", focus: ["Costas", "Bíceps", "Abdômen"] },
          { dayName: "Treino F", title: "Legs B (Variação Inferiores)", focus: ["Posterior", "Glúteos", "Pernas", "Panturrilha"] }
        ];
        return parseInt(daysPerWeek) >= 6 ? cycle : cycle.slice(0, 3);
      }
    },
    ppl_upper_lower: {
      id: "ppl_upper_lower",
      name: "PPL + UPPER / LOWER",
      title: "PPL + Upper / Lower (5 Sessões)",
      shortDesc: "Push, Pull, Legs seguido por Upper (superiores) e Lower (inferiores).",
      weeklyPlanText: "Divisão em 5 sessões semanais combinando especificidade e frequência dupla.",
      sessionsCount: 5,
      getDefaultDays: () => [
        { dayName: "Treino A", title: "Push (Peito, Ombros e Tríceps)", focus: ["Peito", "Ombros", "Tríceps"] },
        { dayName: "Treino B", title: "Pull (Costas, Bíceps e Abdômen)", focus: ["Costas", "Bíceps", "Abdômen"] },
        { dayName: "Treino C", title: "Legs (Pernas, Glúteos e Panturrilha)", focus: ["Pernas", "Glúteos", "Panturrilha"] },
        { dayName: "Treino D", title: "Upper (Membros Superiores Equilibrado)", focus: ["Costas", "Peito", "Ombros", "Bíceps", "Tríceps"] },
        { dayName: "Treino E", title: "Lower (Posterior, Glúteos e Core)", focus: ["Posterior", "Glúteos", "Pernas", "Abdômen"] }
      ]
    },
    abc: {
      id: "abc",
      name: "ABC",
      title: "Divisão ABC (3 Sessões Distintas)",
      shortDesc: "Organiza os grupos musculares em três sessões distintas e complementares.",
      weeklyPlanText: "Ideal para 3 ou 6 sessões semanais (ABC tradicional).",
      sessionsCount: 3,
      getDefaultDays: () => [
        { dayName: "Treino A", title: "Treino A (Peito, Ombros e Tríceps)", focus: ["Peito", "Ombros", "Tríceps"] },
        { dayName: "Treino B", title: "Treino B (Costas, Bíceps e Abdômen)", focus: ["Costas", "Bíceps", "Abdômen"] },
        { dayName: "Treino C", title: "Treino C (Pernas, Posterior e Glúteos)", focus: ["Pernas", "Posterior", "Glúteos", "Panturrilha"] }
      ]
    },
    abcd: {
      id: "abcd",
      name: "ABCD",
      title: "Divisão ABCD (4 Sessões Específicas)",
      shortDesc: "Distribui o volume semanal em 4 sessões equilibradas com ótima recuperação entre grupos.",
      weeklyPlanText: "Indicado para quem treina 4 dias na semana buscando foco moderado por músculo.",
      sessionsCount: 4,
      getDefaultDays: () => [
        { dayName: "Treino A", title: "Treino A (Peito e Tríceps)", focus: ["Peito", "Tríceps", "Abdômen"] },
        { dayName: "Treino B", title: "Treino B (Costas e Bíceps)", focus: ["Costas", "Bíceps"] },
        { dayName: "Treino C", title: "Treino C (Pernas, Glúteos e Panturrilha)", focus: ["Pernas", "Posterior", "Glúteos", "Panturrilha"] },
        { dayName: "Treino D", title: "Treino D (Ombros e Core/Cardio)", focus: ["Ombros", "Abdômen", "Cardio"] }
      ]
    },
    abcde: {
      id: "abcde",
      name: "ABCDE",
      title: "Divisão ABCDE (5 Sessões Dedicadas)",
      shortDesc: "Dedica 5 dias da semana para alto foco por grupamento muscular e recuperação de 7 dias.",
      weeklyPlanText: "Ideal para praticantes intermediários/avançados com 5 dias disponíveis.",
      sessionsCount: 5,
      getDefaultDays: () => [
        { dayName: "Treino A", title: "Treino A (Peitoral Completo)", focus: ["Peito", "Abdômen"] },
        { dayName: "Treino B", title: "Treino B (Dorsais e Lombar)", focus: ["Costas", "Abdômen"] },
        { dayName: "Treino C", title: "Treino C (Membros Inferiores Completo)", focus: ["Pernas", "Posterior", "Glúteos", "Panturrilha"] },
        { dayName: "Treino D", title: "Treino D (Ombros e Trapézio)", focus: ["Ombros", "Cardio"] },
        { dayName: "Treino E", title: "Treino E (Braços — Bíceps e Tríceps)", focus: ["Bíceps", "Tríceps", "Abdômen"] }
      ]
    },
    ab: {
      id: "ab",
      name: "AB",
      title: "Divisão AB (Alternância em 2 Sessões)",
      shortDesc: "Alterna duas sessões distintas (A e B) com equilíbrio entre superiores e inferiores.",
      weeklyPlanText: "Indicado para 2 a 4 sessões semanais alternadas.",
      sessionsCount: 2,
      getDefaultDays: () => [
        { dayName: "Treino A", title: "Treino A (Membros Superiores e Core)", focus: ["Peito", "Costas", "Ombros", "Bíceps", "Tríceps"] },
        { dayName: "Treino B", title: "Treino B (Membros Inferiores e Abdômen)", focus: ["Pernas", "Posterior", "Glúteos", "Panturrilha", "Abdômen"] }
      ]
    },
    bro_split: {
      id: "bro_split",
      name: "BRO SPLIT",
      title: "Bro Split (5 Dias por Grupo Muscular)",
      shortDesc: "Dedica cada sessão a um agrupamento muscular principal com foco concentrado.",
      weeklyPlanText: "5 sessões semanais: Peito, Costas, Ombros, Pernas e Braços.",
      sessionsCount: 5,
      getDefaultDays: () => [
        { dayName: "Treino A", title: "Segunda — Peitoral & Abdômen", focus: ["Peito", "Abdômen"] },
        { dayName: "Treino B", title: "Terça — Costas & Core", focus: ["Costas", "Abdômen"] },
        { dayName: "Treino C", title: "Quarta — Ombros & Cardio", focus: ["Ombros", "Cardio"] },
        { dayName: "Treino D", title: "Quinta — Pernas Completo", focus: ["Pernas", "Posterior", "Glúteos", "Panturrilha"] },
        { dayName: "Treino E", title: "Sexta — Braços (Bíceps e Tríceps)", focus: ["Bíceps", "Tríceps", "Abdômen"] }
      ]
    },
    arnold_split: {
      id: "arnold_split",
      name: "ARNOLD SPLIT",
      title: "Arnold Split (Antagonistas + Pernas)",
      shortDesc: "Combina Peito/Costas, Ombros/Braços e Membros Inferiores.",
      weeklyPlanText: "Clássico de 3 ou 6 sessões semanais explorando antagonistas na mesma sessão.",
      sessionsCount: 3,
      getDefaultDays: (daysPerWeek = 3) => {
        const base = [
          { dayName: "Treino A", title: "Arnold A — Peito & Costas", focus: ["Peito", "Costas", "Abdômen"] },
          { dayName: "Treino B", title: "Arnold B — Ombros & Braços", focus: ["Ombros", "Bíceps", "Tríceps"] },
          { dayName: "Treino C", title: "Arnold C — Pernas, Glúteos & Panturrilha", focus: ["Pernas", "Posterior", "Glúteos", "Panturrilha"] }
        ];
        if (parseInt(daysPerWeek) >= 6) {
          return [
            ...base,
            { dayName: "Treino D", title: "Arnold A2 — Peito & Costas", focus: ["Costas", "Peito", "Abdômen"] },
            { dayName: "Treino E", title: "Arnold B2 — Ombros & Braços", focus: ["Ombros", "Tríceps", "Bíceps"] },
            { dayName: "Treino F", title: "Arnold C2 — Pernas & Posterior", focus: ["Posterior", "Pernas", "Glúteos", "Panturrilha"] }
          ];
        }
        return base;
      }
    },
    custom: {
      id: "custom",
      name: "PERSONALIZADA",
      title: "Divisão Personalizada",
      shortDesc: "Estrutura flexível configurada diretamente pelo praticante no montador.",
      weeklyPlanText: "Adapta-se ao número de dias e grupos prioritários definidos pelo usuário.",
      sessionsCount: 3,
      getDefaultDays: (daysPerWeek = 3, priorities = []) => {
        const count = Math.max(2, Math.min(5, parseInt(daysPerWeek) || 3));
        const prioList = (priorities && priorities.length > 0) ? priorities : ["Peito", "Costas", "Pernas"];
        const allGroups = ["Peito", "Costas", "Pernas", "Ombros", "Posterior", "Glúteos", "Bíceps", "Tríceps", "Abdômen"];
        const days = [];
        for (let i = 0; i < count; i++) {
          const g1 = prioList[i % prioList.length];
          const g2 = allGroups[(i * 2 + 1) % allGroups.length];
          const g3 = allGroups[(i * 2 + 2) % allGroups.length];
          const focus = [...new Set([g1, g2, g3, "Abdômen"])];
          days.push({
            dayName: `Treino ${String.fromCharCode(65 + i)}`,
            title: `Personalizado ${String.fromCharCode(65 + i)} (${focus.slice(0, 3).join(", ")})`,
            focus
          });
        }
        return days;
      }
    }
  };

  static calculateBMI(weightKg, heightCm) {
    if (!weightKg || !heightCm) return { bmi: 22.0, category: "Normal" };
    const heightM = heightCm / 100;
    const bmi = parseFloat((weightKg / (heightM * heightM)).toFixed(1));
    let category = "Normal";
    if (bmi < 18.5) category = "Abaixo do peso";
    else if (bmi >= 18.5 && bmi < 24.9) category = "Peso Normal";
    else if (bmi >= 25 && bmi < 29.9) category = "Sobrepeso";
    else category = "Obesidade";
    return { bmi, category };
  }

  /**
   * Filtragem cautelosa por sensibilidade/limitações informadas.
   * Importante: filtrar exercícios NÃO resolve lesões e NÃO substitui avaliação clínica.
   */
  static isExerciseSafeForInjuries(exercise, userInjuries = []) {
    if (!userInjuries || userInjuries.length === 0 || userInjuries.includes("Nenhuma")) {
      return { isSafe: true, reason: "" };
    }

    const exId = exercise.id || "";
    const name = (exercise.name || "").toLowerCase();

    if (userInjuries.includes("Ombros")) {
      if ((exId === "desenvolvimento_halteres" && exercise.level === "Avançado") ||
          name.includes("atrás do pescoço") || name.includes("arnold") ||
          exId === "mergulho_paralelas" || exId === "triceps_paralelas") {
        return { isSafe: false, reason: "Cautela articular (Ombros): movimento com elevada sobrecarga anterior/rotacional evitado preventivamente." };
      }
    }

    if (userInjuries.includes("Joelhos")) {
      if (exId === "agachamento_livre_barra" || exId === "hiit_esteira" || exId === "polichinelo_hiit" || exId === "afundo_halteres") {
        return { isSafe: false, reason: "Cautela articular (Joelhos): alto impacto ou compressão patelofemoral evitada preventivamente." };
      }
    }

    if (userInjuries.includes("Coluna")) {
      if (exId === "remada_curvada_barra" || exId === "agachamento_livre_barra" || exId === "stiff_halteres" || exId === "levantamento_terra") {
        return { isSafe: false, reason: "Cautela articular (Coluna/Lombar): carga axial direta sobre a coluna evitada preventivamente." };
      }
    }

    if (userInjuries.includes("Cotovelos")) {
      if (exId === "triceps_testa_barra_w" || exId === "triceps_frances_halter" || exId === "triceps_paralelas") {
        return { isSafe: false, reason: "Cautela articular (Cotovelos): flexão profunda sob carga evitada preventivamente." };
      }
    }

    if (userInjuries.includes("Punhos")) {
      if (name.includes("barra reta") || exId === "flexao_braco" || exId === "rosca_direta_barra") {
        return { isSafe: false, reason: "Cautela articular (Punhos): hiperextensão de punho sob carga evitada preventivamente." };
      }
    }

    if (userInjuries.includes("Quadril")) {
      if (exId === "agachamento_livre_barra" || exId === "elevacao_pelvica_barra") {
        return { isSafe: false, reason: "Cautela articular (Quadril): elevada flexão/extensão sob sobrecarga evitada preventivamente." };
      }
    }

    if (userInjuries.includes("Tornozelos")) {
      if (exId === "hiit_esteira" || exId === "polichinelo_hiit" || name.includes("salto")) {
        return { isSafe: false, reason: "Cautela articular (Tornozelos): impacto repetitivo evitado preventivamente." };
      }
    }

    if (userInjuries.includes("Pescoco")) {
      if (name.includes("atrás do pescoço") || exId === "abdominal_remador") {
        return { isSafe: false, reason: "Cautela articular (Cervical): tensão cervical evitada preventivamente." };
      }
    }

    return { isSafe: true, reason: "" };
  }

  static isExerciseCompatibleWithEquipment(exercise, location = "Academia", equipments = []) {
    const exEquip = exercise.equipment || "Academia";
    if (location === "Casa") {
      return exEquip === "Peso Corporal" || exEquip === "Halteres" || exEquip === "Casa";
    }
    if (Array.isArray(equipments) && equipments.length > 0) {
      if (exEquip === "Academia" || exEquip === "Geral") return true;
      return equipments.includes(exEquip);
    }
    return true;
  }

  static estimateWorkoutDuration(exercises) {
    if (!exercises || exercises.length === 0) return 0;
    let totalSeconds = 0;
    exercises.forEach(ex => {
      const sets = ex.sets || 3;
      const rest = ex.restSeconds || 60;
      const executionTime = sets * 45;
      const restTime = Math.max(0, sets - 1) * rest;
      const setupTime = 90;
      totalSeconds += executionTime + restTime + setupTime;
    });
    return Math.max(20, Math.round(totalSeconds / 60));
  }

  static recommendDivision(userProfile = {}) {
    const days = parseInt(userProfile.daysPerWeek) || 4;
    const exp = userProfile.experience || "Intermediário";
    const goal = userProfile.goal || "Hipertrofia";

    if (days <= 2) {
      return { divisionId: "ab", reason: "Para 2 dias/semana, a divisão AB equilibra superiores e inferiores sem excesso de fadiga." };
    }
    if (days === 3) {
      if (exp === "Iniciante" || goal === "Condicionamento" || goal === "Resistência") {
        return { divisionId: "full_body", reason: "Para 3 dias/semana no perfil Iniciante/Condicionamento, Full Body maximiza estímulo neuromotor e gasto calórico." };
      }
      return { divisionId: "ppl", reason: "Para 3 dias/semana em nível Intermediário/Avançado, Push/Pull/Legs separa padrões motores com 72h+ de recuperação." };
    }
    if (days === 4) {
      if (goal === "Força" || exp === "Iniciante") {
        return { divisionId: "upper_lower", reason: "Para 4 dias/semana, Upper/Lower permite frequência dupla semanal com recuperação articular ideal." };
      }
      return { divisionId: "abcd", reason: "Para 4 dias/semana visando hipertrofia, ABCD garante boa densidade sem sessões excessivamente longas." };
    }
    if (days === 5) {
      if (exp === "Avançado" && goal === "Hipertrofia") {
        return { divisionId: "abcde", reason: "Para 5 dias/semana no nível Avançado, ABCDE concentra volume por grupamento com descanso completo semanal." };
      }
      return { divisionId: "ppl_upper_lower", reason: "Para 5 dias/semana, PPL + Upper/Lower combina frequência dupla equilibrada com recuperação eficiente." };
    }
    return { divisionId: "ppl", reason: "Para 6 dias/semana, Push/Pull/Legs A/B permite treinar cada padrão duas vezes na semana." };
  }

  static analyzeProgressionForExercise(exerciseId, historyList = [], userProfile = {}) {
    const allEx = (window.UniFitExerciseService ? window.UniFitExerciseService.getAll() : window.EXERCISES_DATABASE) || [];
    const exObj = allEx.find(e => e.id === exerciseId);
    const goal = userProfile.goal || "Hipertrofia";
    const upperRepTarget = goal === "Força" ? 6 : (goal === "Resistência" ? 16 : 12);
    const isDumbbell = exObj && ((exObj.equipment || "").toLowerCase().includes("halter") || (exObj.name || "").toLowerCase().includes("halter"));
    const incrementStep = isDumbbell ? 1 : 2;

    const sessionsWithEx = [];
    (historyList || []).forEach(h => {
      if (Array.isArray(h.details)) {
        const match = h.details.find(d => d.id === exerciseId);
        if (match && (match.setsCompleted > 0 || (Array.isArray(match.setsLog) && match.setsLog.some(s => s.completed)))) {
          sessionsWithEx.push({
            date: h.date,
            feedback: h.feedback || {},
            detail: match
          });
        }
      }
    });

    if (sessionsWithEx.length === 0) {
      return {
        status: "iniciar",
        badgeClass: "badge-gray",
        badgeLabel: "Base Inicial",
        lastWeightKg: null,
        maxWeightKg: null,
        suggestedNextWeightKg: null,
        recommendationTitle: "Estabelecer Carga de Base",
        recommendationReason: "Registre suas séries reais com técnica limpa para calibrarmos a sobrecarga progressiva das próximas sessões."
      };
    }

    const latest = sessionsWithEx[0];
    const det = latest.detail;
    const setsLog = Array.isArray(det.setsLog) ? det.setsLog : [];
    const doneSets = setsLog.length > 0 ? setsLog.filter(s => s.completed) : [];
    const plannedCount = det.totalSets || setsLog.length || 3;
    const completedCount = doneSets.length > 0 ? doneSets.length : (det.setsCompleted || 0);
    const completionRatio = plannedCount > 0 ? completedCount / plannedCount : 1;

    const lastWeightKg = det.weightUsed !== undefined ? Number(det.weightUsed) : (doneSets.reduce((m, s) => Math.max(m, Number(s.weightKg) || 0), 0));
    const maxWeightKg = sessionsWithEx.reduce((mx, s) => Math.max(mx, Number(s.detail.weightUsed) || 0), lastWeightKg);
    const avgReps = doneSets.length > 0
      ? Math.round(doneSets.reduce((acc, s) => acc + (parseInt(s.repsDone) || 0), 0) / doneSets.length)
      : (parseInt(det.repsDone) || 10);

    const rpe = parseInt(latest.feedback?.perceivedExertion) || 7;
    const rating = latest.feedback?.rating || "Moderado";

    if (rpe >= 9 || rating === "Exaustivo" || completionRatio < 0.75) {
      const reduced = lastWeightKg > 0 ? Math.max(0, Number((lastWeightKg * 0.9).toFixed(1))) : 0;
      return {
        status: "reduzir",
        badgeClass: "badge-gray",
        badgeLabel: "Recuperação / Consolidação",
        lastWeightKg,
        maxWeightKg,
        suggestedNextWeightKg: lastWeightKg,
        recommendationTitle: "Consolidar Carga ou Alívio Preventivo",
        recommendationReason: `Na última sessão (${latest.date}), a dificuldade relatada foi elevada (${rating}, RPE ${rpe}) ou ${completedCount}/${plannedCount} séries concluídas. Mantenha ${lastWeightKg} kg ou reduza para ${reduced} kg priorizando execução e recuperação.`
      };
    }

    if (completionRatio >= 1 && avgReps >= upperRepTarget && rpe <= 7) {
      const suggested = lastWeightKg > 0 ? Number((lastWeightKg + incrementStep).toFixed(1)) : 0;
      return {
        status: "progredir",
        badgeClass: "badge-green",
        badgeLabel: `Sugestão: +${incrementStep} kg`,
        lastWeightKg,
        maxWeightKg,
        suggestedNextWeightKg: suggested,
        recommendationTitle: `Pronto para +${incrementStep} kg${isDumbbell ? " por halter" : ""}`,
        recommendationReason: `Você completou ${completedCount}/${plannedCount} séries com média de ${avgReps} reps em ${latest.date} e esforço ${rating} (RPE ${rpe}). Progredir para ${suggested} kg${isDumbbell ? "/halter" : ""} respeita uma sobrecarga conservadora.`
      };
    }

    if (completionRatio >= 1 && rpe <= 8) {
      return {
        status: "reps",
        badgeClass: "badge-green",
        badgeLabel: "Progredir Repetições",
        lastWeightKg,
        maxWeightKg,
        suggestedNextWeightKg: lastWeightKg,
        recommendationTitle: `Manter ${lastWeightKg} kg e buscar +1 a 2 reps`,
        recommendationReason: `Boa execução em ${latest.date} (${avgReps} reps médias, RPE ${rpe}). Consolide até atingir ${upperRepTarget} reps em todas as séries antes de aumentar a carga.`
      };
    }

    return {
      status: "manter",
      badgeClass: "badge-gray",
      badgeLabel: "Manter Carga",
      lastWeightKg,
      maxWeightKg,
      suggestedNextWeightKg: lastWeightKg,
      recommendationTitle: `Manter ${lastWeightKg} kg`,
      recommendationReason: `Último registro: ${lastWeightKg} kg × ${avgReps} reps (${latest.date}, RPE ${rpe}). Repita a faixa atual até completar todas as séries com controle técnico.`
    };
  }

  static findSmartSubstitutes(exercise, userProfile = {}) {
    if (!exercise) return [];
    const allExercises = (window.UniFitExerciseService ? window.UniFitExerciseService.getAll() : window.EXERCISES_DATABASE) || [];
    const injuries = userProfile.injuries || [];
    const location = userProfile.location || "Academia";
    const equipments = userProfile.equipments || [];
    const avoided = Array.isArray(userProfile.avoidedExercises) ? userProfile.avoidedExercises : [];

    const targetCategory = exercise.category;
    const targetMovement = exercise.movementType || "Composto";

    return allExercises
      .filter(ex => ex.id !== exercise.id && !avoided.includes(ex.id))
      .map(candidate => {
        const safetyCheck = this.isExerciseSafeForInjuries(candidate, injuries);
        if (!safetyCheck.isSafe) return null;

        if (!this.isExerciseCompatibleWithEquipment(candidate, location, equipments)) {
          return null;
        }

        let score = 0;
        const reasons = [];

        if (candidate.category === targetCategory) {
          score += 50;
          reasons.push(`Mesmo grupo muscular principal (${targetCategory})`);
        } else if (candidate.secondaryMuscles && candidate.secondaryMuscles.includes(targetCategory)) {
          score += 25;
          reasons.push(`Ativa ${targetCategory} como sinergista`);
        } else {
          return null;
        }

        if (candidate.movementType === targetMovement) {
          score += 20;
          reasons.push(`Mesmo padrão motor (${targetMovement})`);
        }

        if (candidate.equipment === exercise.equipment) {
          score += 15;
          reasons.push(`Mesmo equipamento (${candidate.equipment})`);
        } else {
          reasons.push(`Equipamento alternativo (${candidate.equipment})`);
        }

        let justification = reasons.join(" • ");
        if (injuries.length > 0 && !injuries.includes("Nenhuma")) {
          justification += ` • Sem contraindicação catalogada para (${injuries.join(", ")}) — mantenha execução cautelosa`;
        }

        return {
          ...candidate,
          matchScore: score,
          justification
        };
      })
      .filter(Boolean)
      .sort((a, b) => b.matchScore - a.matchScore)
      .slice(0, 6);
  }

  static generateWorkoutPlan(userProfile = {}) {
    const {
      name = "Atleta",
      age = 26,
      weight = 70,
      height = 175,
      experience = "Intermediário",
      goal = "Hipertrofia",
      division = "upper_lower",
      volume = "medio",
      daysPerWeek = 4,
      timePerWorkout = 60,
      location = "Academia",
      equipments = [],
      priorities = [],
      exercisePreferences = [],
      avoidedExercises = [],
      injuries = ["Nenhuma"]
    } = userProfile;

    const avoidedIds = Array.isArray(avoidedExercises) ? avoidedExercises : [];
    const recommendedInfo = this.recommendDivision(userProfile);
    const effectiveDivision = (!division || division === "auto") ? recommendedInfo.divisionId : division;

    const bmiData = this.calculateBMI(weight, height);
    const parsedAge = parseInt(age) || 26;

    // 1. Volume e Proteção Fisiológica por Experiência e Idade
    const volumeConfig = this.SUPPORTED_VOLUMES[volume] || this.SUPPORTED_VOLUMES.medio;
    let targetSetsPerExercise = volumeConfig.baseSets;

    let volumeNote = "";
    if (experience === "Iniciante" && volume === "alto") {
      targetSetsPerExercise = 3;
      volumeNote = "Adequação preventiva: volume reduzido para 3 séries por exercício devido ao nível iniciante para favorecer recuperação articular.";
    } else if (parsedAge >= 55 && volume === "alto") {
      targetSetsPerExercise = 3;
      volumeNote = "Adequação por faixa etária (55+): séries ajustadas para 3 por exercício visando maior margem de recuperação tecidual.";
    } else if (volume === "alto") {
      targetSetsPerExercise = 4;
    } else if (volume === "baixo") {
      targetSetsPerExercise = 2;
    } else {
      targetSetsPerExercise = 3;
    }

    // 2. Repetições e Descanso por Objetivo + Idade
    let repRange = "8 - 12";
    let restSeconds = 90;

    if (goal === "Força") {
      repRange = "4 - 6";
      restSeconds = 120;
    } else if (goal === "Resistência") {
      repRange = "12 - 18";
      restSeconds = 45;
    } else if (goal === "Condicionamento" || goal === "Emagrecimento" || goal === "Definição") {
      repRange = "10 - 15";
      restSeconds = 60;
    } else {
      repRange = experience === "Avançado" ? "6 - 10" : "8 - 12";
      restSeconds = 90;
    }

    if (parsedAge >= 50 && restSeconds < 90) {
      restSeconds += 15;
    }

    // 3. Limite de Exercícios por Sessão pelo Tempo Disponível
    const availableMins = parseInt(timePerWorkout) || 60;
    let maxExercisesPerWorkout = 5;
    if (availableMins <= 30) maxExercisesPerWorkout = 3;
    else if (availableMins <= 45) maxExercisesPerWorkout = 4;
    else if (availableMins <= 60) maxExercisesPerWorkout = 6;
    else maxExercisesPerWorkout = 7;

    // 4. Estrutura da Divisão de Treino
    const selectedDivisionConfig = this.SUPPORTED_DIVISIONS[effectiveDivision] || this.SUPPORTED_DIVISIONS.upper_lower;
    const daysStructure = selectedDivisionConfig.getDefaultDays(daysPerWeek, priorities);
    const splitName = `${selectedDivisionConfig.name} (${volumeConfig.label})`;

    const allExercises = (window.UniFitExerciseService ? window.UniFitExerciseService.getAll() : window.EXERCISES_DATABASE) || [];
    const globalUsageCounter = {};

    // 5. Montagem das Sessões evitando repetições excessivas e exercícios evitados
    const daysPlan = daysStructure.map((day, dayIndex) => {
      const candidatePool = [];
      const dayFocusList = [...day.focus];

      if (priorities && priorities.length > 0) {
        dayFocusList.sort((a, b) => {
          const aPriority = priorities.includes(a) ? 1 : 0;
          const bPriority = priorities.includes(b) ? 1 : 0;
          return bPriority - aPriority;
        });
      }

      dayFocusList.forEach(categoryName => {
        let pool = allExercises.filter(ex => ex.category === categoryName && !avoidedIds.includes(ex.id));

        // Equipamentos & Local
        const equipFiltered = pool.filter(ex => this.isExerciseCompatibleWithEquipment(ex, location, equipments));
        if (equipFiltered.length > 0) pool = equipFiltered;

        // Segurança cautelosa por limitações
        const safePool = pool.filter(ex => this.isExerciseSafeForInjuries(ex, injuries).isSafe);

        // Prioriza exercícios menos repetidos nos outros dias para maior variedade semanal,
        // mantendo preferência do usuário na frente
        safePool.sort((a, b) => {
          const aPref = exercisePreferences.includes(a.id) ? 1 : 0;
          const bPref = exercisePreferences.includes(b.id) ? 1 : 0;
          if (aPref !== bPref) return bPref - aPref;
          return (globalUsageCounter[a.id] || 0) - (globalUsageCounter[b.id] || 0);
        });

        const isPriority = priorities.includes(categoryName);
        const countToAdd = isPriority ? 2 : 1;
        if (safePool.length > 0) {
          const picked = safePool.slice(0, countToAdd);
          picked.forEach(ex => {
            globalUsageCounter[ex.id] = (globalUsageCounter[ex.id] || 0) + 1;
          });
          candidatePool.push(...picked);
        }
      });

      // Deduplicação na mesma sessão
      const uniquePool = [];
      const seenIds = new Set();
      candidatePool.forEach(ex => {
        if (!seenIds.has(ex.id)) {
          seenIds.add(ex.id);
          uniquePool.push(ex);
        }
      });

      const selectedExercises = uniquePool.slice(0, maxExercisesPerWorkout).map(ex => {
        let weightMult = 0.4;
        if (experience === "Intermediário") weightMult = 0.55;
        if (experience === "Avançado") weightMult = 0.75;
        if (parsedAge >= 55) weightMult *= 0.85;

        if (ex.category === "Pernas" || ex.category === "Glúteos") weightMult *= 1.25;
        if (ex.category === "Bíceps" || ex.category === "Tríceps") weightMult *= 0.32;

        let sets = targetSetsPerExercise;
        if (priorities.includes(ex.category) && volume !== "alto") {
          sets = Math.min(volumeConfig.maxSets, sets + 1);
        }

        const suggestedWeightKg = ex.equipment === "Peso Corporal" ? 0 : Math.max(5, Math.round(weight * weightMult));

        return {
          ...ex,
          sets,
          reps: repRange,
          restSeconds,
          suggestedWeightKg,
          completed: false,
          notes: ex.movement || "Mantenha postura e cadência controlada."
        };
      });

      const estimatedMinutes = this.estimateWorkoutDuration(selectedExercises);

      return {
        id: `plan_day_${dayIndex + 1}`,
        dayIndex: dayIndex + 1,
        dayName: day.dayName,
        title: day.title || day.focus.join(", "),
        focusMuscles: day.focus,
        estimatedMinutes,
        estimatedDurationText: `${estimatedMinutes} minutos`,
        exercises: selectedExercises
      };
    });

    const injuriesActive = injuries && injuries.length > 0 && !injuries.includes("Nenhuma");
    const injuryDisclaimer = injuriesActive
      ? `Limitações informadas (${injuries.join(", ")}): exercícios de risco biomecânico elevado foram filtrados por cautela. Isso NÃO resolve lesões preexistentes — faça acompanhamento presencial com médico ortopedista ou fisioterapeuta.`
      : "Recomenda-se avaliação física e médica periódica antes de progredir cargas máximas.";

    const organizationJustification = [
      `Divisão escolhida (${selectedDivisionConfig.name}) estruturada em ${daysPlan.length} sessão(ões) para equilibrar estímulo e recuperação muscular (48h–72h por grupo).`,
      division === "auto" ? recommendedInfo.reason : null,
      `Objetivo ${goal} com nível ${experience} (idade ${parsedAge} anos, IMC ${bmiData.bmi}): faixa de ${repRange} repetições e ${restSeconds}s de descanso.`,
      `${volumeConfig.label}: ${targetSetsPerExercise} séries base por exercício (até ${maxExercisesPerWorkout} exercícios/sessão para caber em ~${availableMins} min).`,
      volumeNote || null,
      priorities.length > 0 ? `Ênfase prioritária aplicada para: ${priorities.join(", ")}.` : null,
      avoidedIds.length > 0 ? `Exercícios evitados pelo usuário excluídos da geração (${avoidedIds.length} item(ns)).` : null,
      `Local: ${location}.`,
      injuryDisclaimer
    ].filter(Boolean);

    return {
      planId: "plan_" + Date.now(),
      generatedAt: new Date().toLocaleDateString("pt-BR"),
      userName: name,
      userBmi: bmiData,
      divisionId: effectiveDivision,
      splitName,
      divisionTitle: selectedDivisionConfig.title,
      volumeId: volume,
      volumeName: volumeConfig.label,
      volumeTargetText: volumeConfig.weeklySetsTarget,
      volumeNote,
      goal,
      experience,
      daysPerWeek,
      timePerWorkout: availableMins,
      location,
      daysPlan,
      injuries,
      priorities,
      organizationJustification,
      medicalDisclaimer: "Aviso Importante: O UniFit NÃO fornece diagnósticos médicos nem prescrição clínica. Limitações articulares exigem cautela e orientação presencial de Médico, Fisioterapeuta ou Profissional de Educação Física.",
      observations: organizationJustification
    };
  }
}

window.UniFitAlgorithm = UniFitAlgorithm;
