/* ==========================================================================
   UNIFIT SUBSCRIPTION & CHECKOUT MODULE v5.2
   - Planos consistentes com a página inicial (free, pro_elite, personal)
   - Permissões efetivas vinculadas a cada plano
   - Modo Demonstração / Sandbox explicitamente identificado (sem cobranças falsas)
   - Bloqueio contra ativação indevida via console sem fluxo autenticado
   - Ativação demo, cancelamento, expiração e histórico de transações
   ========================================================================== */

class UniFitSubscription {
  static IS_SANDBOX_DEMO = true;
  static GATEWAY_CONFIGURED = false;

  static PLANS = {
    FREE: {
      id: "free",
      name: "UniFit Gratuito",
      price: 0,
      priceFormatted: "Grátis",
      period: "/mês",
      features: [
        "1 Ficha de Treino Inteligente",
        "Biblioteca Completa de Exercícios",
        "Dashboard de Acompanhamento"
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
        "Fichas Ilimitadas no Montador",
        "Todas as 9 Divisões Oficiais",
        "Modo de Treino ao Vivo com Pausa",
        "Detecção Automática de Recordes (PRs)",
        "Histórico, Gráficos e Galeria de Fotos"
      ]
    },
    PERSONAL: {
      id: "personal",
      name: "Personal & Coach (Demonstração)",
      price: 89.90,
      priceFormatted: "R$ 89,90",
      period: "/mês",
      features: [
        "Recursos do Pro Elite",
        "Múltiplos Alunos no Painel Admin",
        "Relatórios de Sobrecarga e Volume"
      ]
    }
  };

  static getCurrentSubscription() {
    if (!window.UniFitStorage) {
      return { planId: "free", planName: "UniFit Gratuito", status: "active", isDemo: false };
    }
    const sub = window.UniFitStorage.get("unifit_subscription", {
      planId: "free",
      planName: "UniFit Gratuito",
      status: "active",
      isDemo: false,
      renewsAt: "Sem expiração",
      paymentMethod: "Plano Gratuito",
      autoRenew: false
    });

    // Verifica expiração automática caso possua expiresAtTimestamp
    if (sub.expiresAtTimestamp && sub.expiresAtTimestamp < Date.now() && sub.planId !== "free") {
      const expired = {
        ...sub,
        planId: "free",
        planName: "UniFit Gratuito (Expirado -> Padrão)",
        status: "expired",
        autoRenew: false
      };
      window.UniFitStorage.set("unifit_subscription", expired);
      return expired;
    }

    return sub;
  }

  static hasFeatureAccess(featureKey) {
    const sub = this.getCurrentSubscription();
    const isActivePaidOrDemo = (sub.planId === "pro_elite" || sub.planId === "personal") && (sub.status === "active" || sub.status === "paid");

    switch (featureKey) {
      case "unlimited_workouts":
      case "advanced_periods":
      case "photo_gallery":
      case "pdf_export":
        return isActivePaidOrDemo;
      case "coach_tools":
        return sub.planId === "personal" && (sub.status === "active" || sub.status === "paid");
      default:
        return true;
    }
  }

  static getTransactions() {
    return window.UniFitStorage ? window.UniFitStorage.get("unifit_transactions", []) : [];
  }

  static initiateCheckout(planId, paymentMethod = "Pix") {
    const plan = Object.values(this.PLANS).find(p => p.id === planId) || this.PLANS.PRO;

    const demoPixPayload = `00020126580014br.gov.bcb.pix0136unifit-sandbox-demo-${plan.id}-${Date.now()}520400005303986540${plan.price.toFixed(2)}5802BR5913UNIFIT BRASIL6009SAO PAULO62070503***6304`;
    const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encodeURIComponent(demoPixPayload)}`;

    return {
      isDemo: true,
      gatewayConfigured: this.GATEWAY_CONFIGURED,
      plan,
      paymentMethod,
      transactionId: `sandbox_tx_${Date.now()}`,
      pixPayload: demoPixPayload,
      qrCodeUrl,
      disclaimer: "Ambiente Sandbox / Demonstração: Não há gateway financeiro conectado. Nenhuma cobrança real é efetuada."
    };
  }

  /**
   * Em produção, a confirmação ocorre exclusivamente via webhook autenticado no servidor.
   * Sem gateway real configurado, este método ativa SOMENTE o modo demonstração explicitamente rotulado.
   */
  static confirmSubscriptionDemo(planId, paymentMethod = "Pix") {
    if (!window.UniFitAuth || !window.UniFitAuth.isAuthenticated()) {
      throw new Error("Autenticação necessária para alterar o plano.");
    }

    const plan = Object.values(this.PLANS).find(p => p.id === planId) || this.PLANS.PRO;
    const expiresAtTimestamp = Date.now() + 30 * 24 * 60 * 60 * 1000;

    const updatedSub = {
      planId: plan.id,
      planName: plan.name,
      status: "active",
      isDemo: true,
      expiresAtTimestamp,
      renewsAt: new Date(expiresAtTimestamp).toLocaleDateString("pt-BR"),
      paymentMethod: `${paymentMethod} (Sandbox / Demo)`,
      autoRenew: false,
      lastPaymentDate: new Date().toLocaleDateString("pt-BR"),
      activatedAt: new Date().toISOString()
    };

    if (window.UniFitStorage) {
      window.UniFitStorage.set("unifit_subscription", updatedSub);

      // Atualiza exibição do plano no perfil do usuário (sem alterar role)
      const user = window.UniFitAuth.getCurrentUser();
      if (user) {
        user.plan = plan.name;
        window.UniFitStorage.set("unifit_user", user);

        const creds = window.UniFitStorage.get(window.UniFitAuth.STORAGE_KEYS.CREDENTIALS, {});
        if (creds[user.email]) {
          creds[user.email].plan = plan.id;
          window.UniFitStorage.set(window.UniFitAuth.STORAGE_KEYS.CREDENTIALS, creds);
        }
      }

      // Registra transação no histórico de Sandbox
      const txs = this.getTransactions();
      txs.unshift({
        id: `sandbox_tx_${Date.now()}`,
        date: new Date().toISOString(),
        planId: plan.id,
        planName: plan.name,
        amount: plan.price,
        method: `${paymentMethod} (Sandbox)`,
        status: "Simulado / Demo"
      });
      window.UniFitStorage.set("unifit_transactions", txs);
    }

    return updatedSub;
  }

  static cancelSubscription() {
    if (!window.UniFitAuth || !window.UniFitAuth.isAuthenticated()) {
      throw new Error("Autenticação necessária.");
    }

    const freeSub = {
      planId: "free",
      planName: "UniFit Gratuito",
      status: "cancelled",
      isDemo: false,
      renewsAt: "Cancelado (Plano Gratuito ativo)",
      paymentMethod: "Nenhum",
      autoRenew: false,
      cancelledAt: new Date().toISOString()
    };

    if (window.UniFitStorage) {
      window.UniFitStorage.set("unifit_subscription", freeSub);
      const user = window.UniFitAuth.getCurrentUser();
      if (user) {
        user.plan = "UniFit Gratuito";
        window.UniFitStorage.set("unifit_user", user);
        const creds = window.UniFitStorage.get(window.UniFitAuth.STORAGE_KEYS.CREDENTIALS, {});
        if (creds[user.email]) {
          creds[user.email].plan = "free";
          window.UniFitStorage.set(window.UniFitAuth.STORAGE_KEYS.CREDENTIALS, creds);
        }
      }

      const txs = this.getTransactions();
      txs.unshift({
        id: `cancel_${Date.now()}`,
        date: new Date().toISOString(),
        planId: "free",
        planName: "Cancelamento para Gratuito",
        amount: 0,
        method: "Sistema",
        status: "Cancelado"
      });
      window.UniFitStorage.set("unifit_transactions", txs);
    }

    return freeSub;
  }
}

window.UniFitSubscription = UniFitSubscription;
