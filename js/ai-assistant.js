/* ==========================================================================
   UNIFIT FITNESS ASSISTANT ENGINE v5.0 (MOTOR BASEADO EM CIÊNCIA & REGRAS)
   Orientação biomecânica, sugestões de substituições, cálculo de cadência e descanso.
   Transparência: Sistema baseado em regras fisiológicas e evidências científicas,
   com arquitetura preparada para integração com IA generativa via backend seguro.
   Aviso Ético: Não realiza diagnósticos médicos nem prescreve reabilitação clínica.
   ========================================================================== */

class UniFitAIAssistant {
  static getResponse(userQuery) {
    const q = (userQuery || "").toLowerCase().trim();
    const user = window.UniFitAuth ? window.UniFitAuth.getCurrentUser() : null;

    const userGoal = user ? user.goal : "Hipertrofia";
    const userExp = user ? user.experience : "Intermediário";
    const userInjuries = (user && user.injuries && !user.injuries.includes("Nenhuma")) ? user.injuries : [];

    // Verificação de segurança médica
    if (q.includes("dor aguda") || q.includes("estalo no ombro") || q.includes("inchaço") || q.includes("hérnia de disco") || q.includes("lesionei")) {
      return "⚠️ **Aviso de Saúde Importante:**\nO UniFit prioriza sua integridade física. Dores agudas, inchaços, estalos articulares dolorosos ou sintomas neurológicos devem ser avaliados presencialmente por um **Médico Ortopedista ou Fisioterapeuta**. Interrompa a execução de movimentos dolorosos imediatamente.";
    }

    // Perguntas sobre divisões de treino
    if (q.includes("qual divisão") || q.includes("divisao de treino") || q.includes("full body") || q.includes("upper lower") || q.includes("ppl")) {
      return `📌 **Guia de Divisões do UniFit:**
• **FULL BODY (2 a 3x/sem)**: Treina o corpo inteiro por sessão com exercícios multiarticulares. Excelente para conciliar com rotinas ocupadas.
• **UPPER / LOWER (4x/sem)**: Alterna membros superiores e inferiores. Proporciona equilíbrio ideal de estímulo e recuperação de 48-72h.
• **PPL + UPPER / LOWER (5x/sem)**: Push (empurrar), Pull (puxar), Legs (pernas), Upper e Lower. Excelente para praticantes ${userExp === "Iniciante" ? "intermediários/avançados" : "como você"}.
• **ABC e AB**: Estruturas clássicas e flexíveis para dias alternados.`;
    }

    // Volume de treino
    if (q.includes("volume") || q.includes("quantas series") || q.includes("series por semana")) {
      return `📊 **Volume de Treino Adequado:**
Com base nas diretrizes científicas para o seu nível (**${userExp}**) e objetivo (**${userGoal}**):
• **Volume Baixo**: 8 a 10 séries semanais por grupo muscular (ótimo para adaptação inicial ou pouco tempo).
• **Volume Médio**: 12 a 16 séries semanais por grupo (faixa padrão para a maioria dos praticantes).
• **Volume Alto**: 18 a 22 séries semanais (somente com sono impecável e dieta em superávit).`;
    }

    // Supino
    if (q.includes("supino") || q.includes("peito")) {
      let advice = "💪 **Dicas Técnicas para Supino e Peitoral:**\n1. **Adução e Depressão Escapular**: Fixe as escápulas no banco criando estabilidade para os ombros.\n2. **Ângulo dos Cotovelos**: Mantenha os braços em cerca de 45° a 60° em relação ao tronco (nunca a 90°).\n3. **Cadência**: Desça a barra em 2 a 3 segundos sentindo o alongamento muscular, sem rebote no esterno.";
      if (userInjuries.includes("Ombros")) {
        advice += "\n⚠️ *Nota para seu perfil:* Como você relatou sensibilidade nos ombros, priorize o supino com halteres com pegada neutra ou máquina articulada com amplitude controlada.";
      }
      return advice;
    }

    // Agachamento e Pernas
    if (q.includes("agachamento") || q.includes("perna") || q.includes("joelho")) {
      let advice = "🦵 **Agachamento e Quadríceps:**\n1. Afaste os pés ligeiramente além da largura dos ombros com rotação externa leve (15-20°).\n2. Inicie projetando os joelhos para a frente na direção dos dedos dos pés, descendo o quadril de forma estável.\n3. Mantenha o calcanhar totalmente apoiado no chão durante todo o arco de movimento.";
      if (userInjuries.includes("Joelhos")) {
        advice += "\n⚠️ *Nota para seu perfil:* Devido à sensibilidade nos joelhos, substitua o agachamento livre por variações guiadas como Leg Press com pés altos ou Agachamento Búlgaro com carga moderada.";
      }
      return advice;
    }

    // Substituições
    if (q.includes("substituir") || q.includes("trocar exercicio") || q.includes("alternativa")) {
      return "🔄 **Substituição Inteligente:**\nNo UniFit, você pode substituir qualquer exercício tanto no **Montador de Treino** quanto durante a execução no **Modo de Treino ao Vivo**. O sistema analisa o grupo muscular, padrão de movimento, equipamentos disponíveis e filtra automaticamente qualquer contraindicação registrada no seu perfil!";
    }

    // Nutrição e Proteína
    if (q.includes("proteina") || q.includes("dieta") || q.includes("creatina") || q.includes("suplemento")) {
      return "🥗 **Nutrição Baseada em Evidências:**\n• **Consumo Proteico**: 1,6g a 2,2g de proteína por kg de peso corporal ao dia para síntese proteica ótima.\n• **Hidratação**: Calcule 35ml a 40ml de água por kg de peso ao dia.\n• **Creatina**: 3g a 5g diários, de uso contínuo (os efeitos são por saturação muscular crônica, e não agudos no pré-treino).";
    }

    // Saudação
    if (q.includes("olá") || q.includes("oi") || q.includes("ajuda") || q.includes("quem e voce")) {
      const name = user ? user.name.split(" ")[0] : "Atleta";
      return `Olá, ${name}! Sou o **Assistente Fitness UniFit**.
Minhas orientações são fundamentadas nas diretrizes de fisiologia do exercício do ACSM e evidências científicas de hipertrofia.
Como posso te ajudar hoje? Você pode me perguntar sobre:
• Divisões e volume de treino
• Ajustes técnicos de execução
• Como aplicar sobrecarga progressiva
• Nutrição e hidratação esportiva`;
    }

    // Fallback inteligente contextualizado com perfil real
    return `Com base na ciência do treinamento resistido para o objetivo de **${userGoal}**:\nMantenha o foco em boa técnica biomecânica, utilize cadência controlada na fase excêntrica (descida) e busque a sobrecarga progressiva semanal quando atingir o teto de repetições com facilidade. Se tiver dúvidas sobre uma máquina ou exercício específico, basta me perguntar!`;
  }
}

window.UniFitAIAssistant = UniFitAIAssistant;
