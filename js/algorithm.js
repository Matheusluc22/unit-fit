/* ==========================================================================
   UNIFIT INTELLIGENT WORKOUT ALGORITHM v5.0
   Planejamento de treinos personalizados, cálculo fisiológico de volume (baixo, médio, alto),
   divisões oficiais (Full Body, Upper/Lower, PPL+Upper/Lower, ABC, AB),
   substituição inteligente com justificativas biomecânicas e proteção articular estrita.
   ========================================================================== */

class UniFitAlgorithm {
  // Lista oficial de limitações/lesões suportadas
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

  // Opções de Volume de Treino
  static SUPPORTED_VOLUMES = {
    baixo: {
      id: "baixo",
      label: "Volume Baixo",
      shortDesc: "Menor quantidade de séries por grupo muscular (2 a 3 séries por exercício).",
      fullDesc: "Proposta mais enxuta, altamente eficiente para quem possui pouco tempo de treino, está iniciando na musculação ou busca recuperação mais rápida entre os estímulos.",
      baseSets: 2,
      maxSets: 3,
      weeklySetsTarget: "8 a 10 séries semanais por grupo"
    },
    medio: {
      id: "medio",
      label: "Volume Médio",
      shortDesc: "Quantidade moderada de séries (3 a 4 séries por exercício).",
      fullDesc: "Busca o equilíbrio ideal entre intensidade do estímulo hipertrófico e capacidade fisiológica de recuperação muscular. Recomendado para a maioria dos praticantes intermediários.",
      baseSets: 3,
      maxSets: 4,
      weeklySetsTarget: "12 a 16 séries semanais por grupo"
    },
    alto: {
      id: "alto",
      label: "Volume Alto",
      shortDesc: "Maior quantidade de séries (4 a 5 séries por exercício).",
      fullDesc: "Exige atenção especial à recuperação muscular, qualidade do sono e nutrição. Indicado para praticantes avançados com boa capacidade adaptativa individual.",
      baseSets: 4,
      maxSets: 5,
      weeklySetsTarget: "18 a 22 séries semanais por grupo"
    }
  };

  // Divisões de Treino Oficiais
  static SUPPORTED_DIVISIONS = {
    full_body: {
      id: "full_body",
      name: "FULL BODY",
      title: "Full Body (Corpo Inteiro)",
      shortDesc: "Trabalha os principais grupos musculares em cada sessão.",
      weeklyPlanText: "Indicado para 2 a 3 sessões semanais com estímulos globais alternados.",
      sessionsCount: 3,
      getDefaultDays: () => [
        { dayName: "Treino A", title: "Full Body A (Foco Força / Compostos)", focus: ["Peito", "Costas", "Pernas", "Ombros", "Abdômen"] },
        { dayName: "Treino B", title: "Full Body B (Foco Tensão / Densidade)", focus: ["Pernas", "Posterior", "Costas", "Peito", "Tríceps", "Bíceps"] },
        { dayName: "Treino C", title: "Full Body C (Foco Equilíbrio / Acessórios)", focus: ["Peito", "Costas", "Glúteos", "Ombros", "Panturrilha", "Abdômen"] }
      ]
    },
    upper_lower: {
      id: "upper_lower",
      name: "UPPER / LOWER",
      title: "Upper / Lower (Superiores / Inferiores)",
      shortDesc: "Alterna sessões de membros superiores (Upper) e membros inferiores (Lower).",
      weeklyPlanText: "Ideal para 4 dias semanais (ex: Seg/Ter e Qui/Sex), proporcionando descanso ótimo para os tecidos.",
      sessionsCount: 4,
      getDefaultDays: () => [
        { dayName: "Treino A", title: "Upper A (Peito, Costas, Ombros e Braços)", focus: ["Peito", "Costas", "Ombros", "Tríceps", "Bíceps"] },
        { dayName: "Treino B", title: "Lower A (Quadríceps, Glúteos e Panturrilhas)", focus: ["Pernas", "Glúteos", "Panturrilha", "Abdômen"] },
        { dayName: "Treino C", title: "Upper B (Foco Costas e Peito Superior)", focus: ["Costas", "Peito", "Ombros", "Bíceps", "Tríceps"] },
        { dayName: "Treino D", title: "Lower B (Posterior de Coxa, Glúteos e Core)", focus: ["Posterior", "Glúteos", "Pernas", "Panturrilha", "Abdômen"] }
      ]
    },
    ppl_upper_lower: {
      id: "ppl_upper_lower",
      name: "PPL + UPPER / LOWER",
      title: "PPL + Upper / Lower (5 Dias Semanais)",
      shortDesc: "Push (Empurrar), Pull (Puxar), Legs (Pernas), Upper (Superiores) e Lower (Inferiores).",
      weeklyPlanText: "Proposta estruturada em 5 sessões semanais, combinando especificidade motora e alta frequência.",
      sessionsCount: 5,
      getDefaultDays: () => [
        { dayName: "Treino A", title: "Push (Peito, Ombros e Tríceps)", focus: ["Peito", "Ombros", "Tríceps"] },
        { dayName: "Treino B", title: "Pull (Costas, Bíceps e Trapézio)", focus: ["Costas", "Bíceps", "Abdômen"] },
        { dayName: "Treino C", title: "Legs (Pernas Completo, Quadríceps e Panturrilha)", focus: ["Pernas", "Glúteos", "Panturrilha"] },
        { dayName: "Treino D", title: "Upper (Membros Superiores Equilíbrio)", focus: ["Costas", "Peito", "Ombros", "Bíceps", "Tríceps"] },
        { dayName: "Treino E", title: "Lower (Posterior de Coxa, Glúteos e Core)", focus: ["Posterior", "Glúteos", "Pernas", "Abdômen"] }
      ]
    },
    abc: {
      id: "abc",
      name: "ABC",
      title: "Divisão ABC (3 Sessões Distintas)",
      shortDesc: "Organiza os grupos musculares em três sessões complementares e coerentes.",
      weeklyPlanText: "Permite 3 sessões semanais diretas (ex: Seg/Qua/Sex) ou rotatividade flexível.",
      sessionsCount: 3,
      getDefaultDays: () => [
        { dayName: "Treino A", title: "Treino A (Peito, Ombros e Tríceps)", focus: ["Peito", "Ombros", "Tríceps"] },
        { dayName: "Treino B", title: "Treino B (Costas, Bíceps e Abdômen)", focus: ["Costas", "Bíceps", "Abdômen"] },
        { dayName: "Treino C", title: "Treino C (Membros Inferiores & Glúteos)", focus: ["Pernas", "Posterior", "Glúteos", "Panturrilha"] }
      ]
    },
    ab: {
      id: "ab",
      name: "AB",
      title: "Divisão AB (Alternância em 2 Sessões)",
      shortDesc: "Permite alternar duas sessões diferentes (A e B) com distribuição muscular equilibrada.",
      weeklyPlanText: "Excelente para frequências de 2, 4 ou dias alternados, mantendo treinos objetivos.",
      sessionsCount: 2,
      getDefaultDays: () => [
        { dayName: "Treino A", title: "Treino A (Membros Superiores & Core)", focus: ["Peito", "Costas", "Ombros", "Bíceps", "Tríceps"] },
        { dayName: "Treino B", title: "Treino B (Membros Inferiores & Posterior)", focus: ["Pernas", "Posterior", "Glúteos", "Panturrilha", "Abdômen"] }
      ]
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

  // Verifica se um exercício é contraindicado para as lesões relatadas pelo usuário
  static isExerciseSafeForInjuries(exercise, userInjuries = []) {
    if (!userInjuries || userInjuries.length === 0 || userInjuries.includes("Nenhuma")) {
      return { isSafe: true, reason: "" };
    }

    const exId = exercise.id || "";
    const name = (exercise.name || "").toLowerCase();
    const cat = (exercise.category || "").toLowerCase();

    // Ombros
    if (userInjuries.includes("Ombros")) {
      if (exId === "desenvolvimento_halteres" && exercise.level === "Avançado") {
        return { isSafe: false, reason: "Desenvolvimento pesado de ombros pode comprimir a articulação acometida." };
      }
      if (name.includes("atrás do pescoço") || name.includes("desenvolvimento arnold") || name.includes("elevação frontal barra")) {
        return { isSafe: false, reason: "Movimentos com rotação ou alavancas extremas provocam estresse no manguito rotador." };
      }
      if (exId === "mergulho_paralelas" || exId === "triceps_paralelas") {
        return { isSafe: false, reason: "Hiperextensão de ombro sob carga corporal intensa." };
      }
    }

    // Joelhos
    if (userInjuries.includes("Joelhos")) {
      if (exId === "agachamento_livre_barra" || exId === "hiit_esteira" || exId === "afundo_halteres" || exId === "cadeira_extensora_pesada") {
        return { isSafe: false, reason: "Impacto ou alta compressão patelofemoral. Substituído preventivamente por variações de menor estresse." };
      }
    }

    // Coluna / Lombar
    if (userInjuries.includes("Coluna")) {
      if (exId === "remada_curvada_barra" || exId === "agachamento_livre_barra" || exId === "stiff_halteres" || exId === "levantamento_terra") {
        return { isSafe: false, reason: "Exercícios com carga axial sobre a coluna foram evitados para proteger os discos intervertebrais." };
      }
      if (name.includes("good morning") || name.includes("curvada sem apoio")) {
        return { isSafe: false, reason: "Alavanca lombar desfavorável para indivíduos com dor na coluna." };
      }
    }

    // Cotovelos
    if (userInjuries.includes("Cotovelos")) {
      if (exId === "triceps_testa_barra_w" || exId === "triceps_frances" || exId === "triceps_paralelas") {
        return { isSafe: false, reason: "Extensões profundas de cotovelo causam momento de torque excessivo sobre os tendões." };
      }
    }

    // Punhos
    if (userInjuries.includes("Punhos")) {
      if (name.includes("barra reta") || exId === "flexao_braco" || exId === "rosca_direta_barra") {
        return { isSafe: false, reason: "Flexão de solo e barras retas exigem hiperextensão ou supinação rígida de punho." };
      }
    }

    // Quadril
    if (userInjuries.includes("Quadril")) {
      if (exId === "agachamento_livre_barra" || exId === "elevacao_pelvica_barra" || name.includes("sumo")) {
        return { isSafe: false, reason: "Grandes amplitudes de flexão ou abdução sob sobrecarga extrema." };
      }
    }

    // Tornozelos
    if (userInjuries.includes("Tornozelos")) {
      if (exId === "hiit_esteira" || name.includes("salto") || name.includes("afundo dinâmico")) {
        return { isSafe: false, reason: "Impacto no tornozelo e dorsiflexão extrema sob carga." };
      }
    }

    // Pescoço / Cervical
    if (userInjuries.includes("Pescoco")) {
      if (name.includes("encolhimento pesado") || name.includes("atrás do pescoço") || exId === "abdominal_remador") {
        return { isSafe: false, reason: "Sobrecarga tensional sobre os músculos escalenos e trapézio superior." };
      }
    }

    return { isSafe: true, reason: "" };
  }

  // Estima a duração real em minutos com base no volume e descanso
  static estimateWorkoutDuration(exercises) {
    if (!exercises || exercises.length === 0) return 0;
    let totalSeconds = 0;
    exercises.forEach(ex => {
      const sets = ex.sets || 3;
      const rest = ex.restSeconds || 60;
      // 45 segundos de execução ativa por série
      const executionTime = sets * 45;
      const restTime = Math.max(0, sets - 1) * rest;
      const setupTime = 90; // 1.5 minutos de transição e ajuste de aparelho
      totalSeconds += executionTime + restTime + setupTime;
    });
    return Math.max(20, Math.round(totalSeconds / 60));
  }

  // SISTEMA INTELIGENTE DE SUBSTITUIÇÃO DE EXERCÍCIOS
  // Busca alternativas considerando grupo muscular, padrão de movimento, equipamentos e segurança articular
  static findSmartSubstitutes(exercise, userProfile = {}) {
    if (!exercise) return [];
    const allExercises = window.EXERCISES_DATABASE || [];
    const injuries = userProfile.injuries || [];
    const location = userProfile.location || "Academia";

    const targetCategory = exercise.category;
    const targetMovement = exercise.movementType || "Composto";

    return allExercises
      .filter(ex => ex.id !== exercise.id)
      .map(candidate => {
        // Verifica segurança de lesões
        const safetyCheck = this.isExerciseSafeForInjuries(candidate, injuries);
        if (!safetyCheck.isSafe) return null;

        // Verifica equipamento e local
        if (location === "Casa" && candidate.equipment !== "Casa" && candidate.equipment !== "Peso Corporal") {
          return null;
        }

        // Calcula pontuação de afinidade biomecânica
        let score = 0;
        let reasons = [];

        if (candidate.category === targetCategory) {
          score += 50;
          reasons.push(`Mesmo grupo muscular principal (${targetCategory})`);
        } else if (candidate.secondaryMuscles && candidate.secondaryMuscles.includes(targetCategory)) {
          score += 25;
          reasons.push(`Envolve ${targetCategory} como sinergista importante`);
        } else {
          return null; // Não relacionado
        }

        if (candidate.movementType === targetMovement) {
          score += 20;
          reasons.push(`Mesmo padrão motor (${targetMovement})`);
        }

        // Afinidade de equipamento
        if (candidate.equipment === exercise.equipment) {
          score += 15;
          reasons.push(`Mesmo equipamento (${candidate.equipment})`);
        } else {
          reasons.push(`Alternativa em ${candidate.equipment}`);
        }

        // Justificativa clínica/biomecânica
        let justification = reasons.join(" • ");
        if (injuries.length > 0 && !injuries.includes("Nenhuma")) {
          justification += ` • Seguro para suas limitações informadas (${injuries.join(", ")})`;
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

  // GERAÇÃO INTELIGENTE DE FICHA PERSONALIZADA
  static generateWorkoutPlan(userProfile = {}) {
    const {
      name = "Atleta",
      weight = 70,
      height = 175,
      experience = "Intermediário",
      goal = "Hipertrofia",
      division = "upper_lower",
      volume = "medio",
      daysPerWeek = 4,
      timePerWorkout = 60,
      location = "Academia",
      priorities = [],
      exercisePreferences = [],
      injuries = ["Nenhuma"]
    } = userProfile;

    const bmiData = this.calculateBMI(weight, height);

    // 1. Resolução do Volume Escolhido
    const volumeConfig = this.SUPPORTED_VOLUMES[volume] || this.SUPPORTED_VOLUMES.medio;
    let targetSetsPerExercise = volumeConfig.baseSets;

    // Proteção fisiológica contra volume excessivo para iniciantes
    let volumeNote = "";
    if (experience === "Iniciante" && volume === "alto") {
      targetSetsPerExercise = 3; // Adequação de segurança
      volumeNote = "Ajuste preventivo: Volume adaptado para 3 séries por exercício para garantir recuperação adequada e prevenir lesões no estágio iniciante.";
    } else if (volume === "alto") {
      targetSetsPerExercise = 4;
    } else if (volume === "baixo") {
      targetSetsPerExercise = 2;
    } else {
      targetSetsPerExercise = 3;
    }

    // 2. Parâmetros de Repetições e Descanso por Objetivo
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
      // Hipertrofia (padrão ouro)
      repRange = experience === "Avançado" ? "6 - 10" : "8 - 12";
      restSeconds = 90;
    }

    // 3. Limite de Exercícios por Sessão conforme Tempo Disponível
    const availableMins = parseInt(timePerWorkout) || 60;
    let maxExercisesPerWorkout = 5;
    if (availableMins <= 30) maxExercisesPerWorkout = 3;
    else if (availableMins <= 45) maxExercisesPerWorkout = 4;
    else if (availableMins <= 60) maxExercisesPerWorkout = 6;
    else maxExercisesPerWorkout = 7;

    // 4. Estrutura da Divisão de Treino
    const selectedDivisionConfig = this.SUPPORTED_DIVISIONS[division] || this.SUPPORTED_DIVISIONS.upper_lower;
    const daysStructure = selectedDivisionConfig.getDefaultDays();
    const splitName = `${selectedDivisionConfig.name} (${volumeConfig.label})`;

    const allExercises = window.EXERCISES_DATABASE || [];

    // 5. Montagem das Sessões com Respeito a Prioridades, Lesões e Equipamento
    const daysPlan = daysStructure.map((day, dayIndex) => {
      let candidatePool = [];
      const dayFocusList = [...day.focus];

      // Se houver prioridades que coincidam com o foco deste dia, coloca-os na frente
      if (priorities && priorities.length > 0) {
        dayFocusList.sort((a, b) => {
          const aPriority = priorities.includes(a) ? 1 : 0;
          const bPriority = priorities.includes(b) ? 1 : 0;
          return bPriority - aPriority;
        });
      }

      dayFocusList.forEach(categoryName => {
        let pool = allExercises.filter(ex => ex.category === categoryName);

        // Filtro estrito de local / equipamento
        if (location === "Casa") {
          pool = pool.filter(ex => ex.equipment === "Casa" || ex.equipment === "Peso Corporal");
        }

        // Filtro estrito de segurança contra lesões relatadas
        const safePool = pool.filter(ex => {
          const check = this.isExerciseSafeForInjuries(ex, injuries);
          return check.isSafe;
        });

        // Ordenar se o usuário tem preferência cadastrada
        if (exercisePreferences && exercisePreferences.length > 0) {
          safePool.sort((a, b) => {
            const aPref = exercisePreferences.includes(a.id) ? 1 : 0;
            const bPref = exercisePreferences.includes(b.id) ? 1 : 0;
            return bPref - aPref;
          });
        }

        // Adiciona exercícios ao pool do dia
        const isPriority = priorities.includes(categoryName);
        const countToAdd = isPriority ? 2 : 1;
        if (safePool.length > 0) {
          candidatePool.push(...safePool.slice(0, countToAdd));
        }
      });

      // Deduplica por ID
      const uniquePool = [];
      const seenIds = new Set();
      candidatePool.forEach(ex => {
        if (!seenIds.has(ex.id)) {
          seenIds.add(ex.id);
          uniquePool.push(ex);
        }
      });

      // Limita ao número de exercícios da duração da sessão
      const selectedExercises = uniquePool.slice(0, maxExercisesPerWorkout).map(ex => {
        let weightMult = 0.4;
        if (experience === "Intermediário") weightMult = 0.55;
        if (experience === "Avançado") weightMult = 0.75;

        if (ex.category === "Pernas") weightMult *= 1.3;
        if (ex.category === "Bíceps" || ex.category === "Tríceps") weightMult *= 0.35;

        // Se for grupo muscular prioritário, adiciona uma série a mais se o volume não for alto
        let sets = targetSetsPerExercise;
        if (priorities.includes(ex.category) && volume !== "alto") {
          sets = Math.min(volumeConfig.maxSets, sets + 1);
        }

        const suggestedWeightKg = Math.round(weight * weightMult);

        return {
          ...ex,
          sets: sets,
          reps: repRange,
          restSeconds: restSeconds,
          suggestedWeightKg: Math.max(5, suggestedWeightKg),
          completed: false,
          notes: ex.movement || "Mantenha a postura e a cadência controlada na fase excêntrica."
        };
      });

      const estimatedMinutes = this.estimateWorkoutDuration(selectedExercises);

      return {
        dayIndex: dayIndex + 1,
        dayName: day.dayName,
        title: day.title || day.focus.join(", "),
        focusMuscles: day.focus,
        estimatedMinutes,
        estimatedDurationText: `${estimatedMinutes} minutos`,
        exercises: selectedExercises
      };
    });

    return {
      planId: "plan_" + Date.now(),
      generatedAt: new Date().toLocaleDateString("pt-BR"),
      userName: name,
      userBmi: bmiData,
      divisionId: division,
      splitName,
      divisionTitle: selectedDivisionConfig.title,
      volumeId: volume,
      volumeName: volumeConfig.label,
      volumeTargetText: volumeConfig.weeklySetsTarget,
      volumeNote,
      goal,
      experience,
      daysPlan,
      injuries,
      priorities,
      medicalDisclaimer: "Atenção: O sistema UniFit calcula prescrições com base em diretrizes biomecânicas e nos dados fornecidos, porém NÃO realiza diagnósticos médicos e NÃO substitui a avaliação presencial de um profissional de Educação Física, Médico ou Fisioterapeuta.",
      observations: [
        `Volume planejado: ${volumeConfig.label} (${volumeConfig.weeklySetsTarget}).`,
        "Aplique a sobrecarga progressiva com responsabilidade: priorize sempre a forma correta antes de aumentar a carga.",
        "Mantenha um intervalo de 48 a 72 horas antes de exigir esforço máximo do mesmo grupo muscular."
      ]
    };
  }
}

window.UniFitAlgorithm = UniFitAlgorithm;
