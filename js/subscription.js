/* ==========================================================================
   UNIFIT SUBSCRIPTION & CHECKOUT MODULE v5.0 (MODO DEMONSTRAÇÃO / SANDBOX)
   Gerenciamento transparente de planos de assinatura.
   Aviso de Segurança: Sem integração com gateway financeiro em produção,
   todas as operações são identificadas explicitamente como demonstração/simulação.
   Nenhuma cobrança bancária real é efetuada nesta modalidade.
   ========================================================================== */

class UniFitSubscription {
  static IS_SANDBOX_DEMO = true;

  static PLANS = {
    FREE: {
      id: "free",
      name: "UniFit Gratuito",
      price: 0,
      priceFormatted: "Grátis",
      period: "Sempre Grátis",
      features: [
        "Acesso à biblioteca básica de exercícios",
        "Montador de 1 ficha personalizada",
        "Acompanhamento de peso corporal",
        "Modo de treino ao vivo básico"
      ]
    },
    PRO: {
      id: "pro_elite",
      name: "Pro Elite (Demonstração)",
      price: 29.90,
      priceFormatted: "R$ 29,90",
      period: "/mês",
      badge: "Mais Popular",
      features: [
        "Fichas inteligentes ilimitadas com algoritmo v5.0",
        "Todas as divisões oficiais (Full Body, Upper/Lower, PPL, etc.)",
        "Substituição inteligente de exercícios com justificativa",
        "Detecção de Recordes Pessoais (PRs) e sobrecarga",
        "Histórico e gráficos completos (30d, 90d, 180d)",
        "Assistente fitness sem limites"
      ]
    },
    PERSONAL: {
      id: "personal",
      name: "Personal & Coach (Demonstração)",
      price: 89.90,
      priceFormatted: "R$ 89,90",
      period: "/mês",
      features: [
        "Tudo do plano Pro Elite",
        "Gestão de múltiplos alunos e fichas",
        "Exportação de relatórios de evolução em PDF",
        "Suporte prioritário da equipe"
      ]
    }
  };

  static getCurrentSubscription() {
    if (window.UniFitStorage) {
      return window.UniFitStorage.get("unifit_subscription", {
        planId: "pro_elite",
        planName: "Pro Elite (Demonstração)",
        status: "paid",
        isDemo: true,
        renewsAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toLocaleDateString("pt-BR"),
        paymentMethod: "Pix (Simulação)",
        autoRenew: false
      });
    }
    return { planId: "pro_elite", planName: "Pro Elite (Demonstração)", status: "paid", isDemo: true };
  }

  static initiateCheckout(planId, paymentMethod = "Pix") {
    const plan = Object.values(this.PLANS).find(p => p.id === planId) || this.PLANS.PRO;

    // Payload de demonstração
    const demoPixPayload = `00020126580014br.gov.bcb.pix0136unifit-sandbox-demo-${plan.id}-${Date.now()}520400005303986540${plan.price.toFixed(2)}5802BR5913UNIFIT BRASIL6009SAO PAULO62070503***6304`;
    const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encodeURIComponent(demoPixPayload)}`;

    return {
      isDemo: true,
      plan,
      paymentMethod,
      transactionId: `demo_tx_${Date.now()}`,
      pixPayload: demoPixPayload,
      qrCodeUrl,
      disclaimer: "Ambiente de Testes: Esta transação é uma simulação segura de demonstração. Nenhum valor monetário real é cobrado da sua conta."
    };
  }

  static confirmSubscriptionDemo(planId, paymentMethod = "Pix") {
    const plan = Object.values(this.PLANS).find(p => p.id === planId) || this.PLANS.PRO;

    const updatedSub = {
      planId: plan.id,
      planName: plan.name,
      status: "paid",
      isDemo: true,
      renewsAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toLocaleDateString("pt-BR"),
      paymentMethod: `${paymentMethod} (Demonstração)`,
      autoRenew: false,
      lastPaymentDate: new Date().toLocaleDateString("pt-BR"),
      activatedAt: new Date().toISOString()
    };

    if (window.UniFitStorage) {
      window.UniFitStorage.set("unifit_subscription", updatedSub);
    }

    return updatedSub;
  }
}

window.UniFitSubscription = UniFitSubscription;
