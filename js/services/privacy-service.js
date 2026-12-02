/* ==========================================================================
   UNIFIT PRIVACY, LGPD & DATA EXPORT SERVICE v5.2
   - Portabilidade de Dados da conta autenticada (JSON completo)
   - Exportação do histórico de treinos e medidas em CSV
   - Impressão / Exportação da ficha atual em PDF
   - Direito ao Esquecimento: exclusão exclusiva da conta autenticada e seus dados
   ========================================================================== */

window.UniFitPrivacyService = {
  exportAllUserDataJSON() {
    if (!window.UniFitAuth || !window.UniFitAuth.isAuthenticated()) {
      if (window.showUniFitToast) window.showUniFitToast("Faça login para exportar seus dados.", "yellow");
      return false;
    }

    const user = window.UniFitAuth.getCurrentUser();
    const plan = window.UniFitStorage.get("unifit_workout_plan", null);
    const customWorkouts = window.UniFitStorage.get("unifit_custom_workouts", []);
    const history = window.UniFitStorage.get("unifit_history", []);
    const measurements = window.UniFitStorage.get("unifit_measurements", []);
    const prs = window.UniFitStorage.get("unifit_personal_records", {});
    const prHistory = window.UniFitStorage.get("unifit_pr_history", []);
    const gamification = window.UniFitStorage.get("unifit_gamification", {});
    const subscription = window.UniFitStorage.get("unifit_subscription", {});
    const transactions = window.UniFitStorage.get("unifit_transactions", []);
    const photos = window.UniFitStorage.get("unifit_evolution_photos", []);

    const exportPackage = {
      exportDate: new Date().toISOString(),
      platform: "UniFit System v5.2",
      compliance: "LGPD - Lei nº 13.709/2018",
      accountEmail: user.email,
      userData: user,
      activeWorkoutPlan: plan,
      customWorkouts,
      workoutHistory: history,
      bodyMeasurements: measurements,
      personalRecords: prs,
      personalRecordsHistory: prHistory,
      gamification,
      subscription,
      transactions,
      evolutionPhotosCount: photos.length,
      evolutionPhotos: photos.map(p => ({ id: p.id, date: p.date, title: p.title }))
    };

    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(exportPackage, null, 2));
    const downloadAnchor = document.createElement("a");
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `unifit_dados_${user.email.split("@")[0]}_${new Date().toISOString().split("T")[0]}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();

    if (window.showUniFitToast) {
      window.showUniFitToast("📥 Dados completos da sua conta exportados em JSON (LGPD).", "green");
    }
    return true;
  },

  exportHistoryToCSV() {
    if (!window.UniFitAuth || !window.UniFitAuth.isAuthenticated()) {
      if (window.showUniFitToast) window.showUniFitToast("Faça login para exportar seu histórico.", "yellow");
      return false;
    }

    const history = window.UniFitStorage ? window.UniFitStorage.get("unifit_history", []) : [];
    if (!history || history.length === 0) {
      if (window.showUniFitToast) window.showUniFitToast("Nenhum histórico disponível para exportação.", "yellow");
      return false;
    }

    let csvContent = "\uFEFF";
    csvContent += "Data;Treino;Duração (min);Exercícios Concluídos;Séries Concluídas;Tonelagem Total (kg);XP Ganho\n";

    history.forEach(h => {
      csvContent += `${h.date};"${(h.workoutTitle || "").replace(/"/g, '""')}";${h.durationMinutes || 0};${h.exercisesCompleted || 0};${h.completedSetsCount || 0};${h.totalTonnageKg || 0};${h.xpEarned || 0}\n`;
    });

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `unifit_historico_treinos_${new Date().toISOString().split("T")[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);

    if (window.showUniFitToast) {
      window.showUniFitToast("📊 Histórico de treinos exportado com sucesso em CSV!", "green");
    }
    return true;
  },

  exportMeasurementsToCSV() {
    if (!window.UniFitAuth || !window.UniFitAuth.isAuthenticated()) return false;

    const list = window.UniFitStorage ? window.UniFitStorage.get("unifit_measurements", []) : [];
    if (!list || list.length === 0) {
      if (window.showUniFitToast) window.showUniFitToast("Nenhuma medida corporal registrada para exportar.", "yellow");
      return false;
    }

    let csvContent = "\uFEFF";
    csvContent += "Data;Peso (kg);Braço (cm);Peito (cm);Cintura (cm);Quadril (cm);Coxas (cm);Panturrilha (cm);% Gordura\n";
    list.forEach(m => {
      csvContent += `${m.date};${m.weight || 0};${m.arm || 0};${m.chest || 0};${m.waist || 0};${m.hips || 0};${m.legs || 0};${m.calves || 0};${m.bodyFat || 0}\n`;
    });

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `unifit_medidas_${new Date().toISOString().split("T")[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);

    if (window.showUniFitToast) {
      window.showUniFitToast("📏 Medidas corporais exportadas em CSV!", "green");
    }
    return true;
  },

  exportWorkoutToPDF(workoutPlan) {
    if (!workoutPlan) {
      if (window.showUniFitToast) window.showUniFitToast("Nenhum treino selecionado para impressão/PDF.", "red");
      return false;
    }

    const printWindow = window.open("", "_blank");
    if (!printWindow) {
      if (window.showUniFitToast) window.showUniFitToast("Permita pop-ups no navegador para gerar a versão PDF.", "yellow");
      return false;
    }

    let exercisesHTML = "";
    (workoutPlan.exercises || []).forEach((ex, idx) => {
      exercisesHTML += `
        <tr>
          <td>${idx + 1}</td>
          <td><strong>${ex.name}</strong></td>
          <td>${ex.category}</td>
          <td>${ex.sets} séries</td>
          <td>${ex.reps} reps</td>
          <td>${ex.suggestedWeightKg || 0} kg</td>
          <td>${ex.restSeconds || 60}s</td>
        </tr>
      `;
    });

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Ficha de Treino - ${workoutPlan.title || "UniFit"}</title>
        <style>
          body { font-family: 'Segoe UI', Arial, sans-serif; padding: 30px; color: #1E293B; }
          h1 { color: #166534; border-bottom: 2px solid #22C55E; padding-bottom: 8px; }
          .header-info { margin-bottom: 20px; font-size: 14px; color: #475569; }
          table { width: 100%; border-collapse: collapse; margin-top: 15px; }
          th, td { border: 1px solid #CBD5E1; padding: 10px; text-align: left; }
          th { background-color: #F1F5F9; color: #0F172A; }
          .footer { margin-top: 30px; font-size: 12px; color: #94A3B8; border-top: 1px solid #E2E8F0; padding-top: 10px; }
        </style>
      </head>
      <body>
        <h1>🏋️‍♂️ UniFit - Ficha de Treino Personalizada</h1>
        <div class="header-info">
          <p><strong>Ficha:</strong> ${workoutPlan.title || workoutPlan.dayName}</p>
          <p><strong>Tempo Estimado:</strong> ${workoutPlan.estimatedDurationText || "45 min"}</p>
          <p><strong>Data de Geração:</strong> ${new Date().toLocaleDateString("pt-BR")}</p>
        </div>

        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>Exercício</th>
              <th>Grupo Muscular</th>
              <th>Séries</th>
              <th>Repetições</th>
              <th>Carga Sugerida</th>
              <th>Descanso</th>
            </tr>
          </thead>
          <tbody>
            ${exercisesHTML}
          </tbody>
        </table>

        <div class="footer">
          <p>Documento gerado pela Plataforma UniFit. Não substitui orientação presencial de Profissional de Educação Física ou Médico.</p>
        </div>
        <script>
          window.onload = function() { window.print(); };
        </script>
      </body>
      </html>
    `);

    printWindow.document.close();
    return true;
  },

  deleteAccountAndData(skipConfirm = false) {
    if (!window.UniFitAuth || !window.UniFitAuth.isAuthenticated()) return false;

    const confirmDelete = skipConfirm || confirm(
      "⚠️ ATENÇÃO (LGPD): Esta ação irá excluir DEFINITIVAMENTE a sua conta atual e todos os seus treinos, histórico, medidas, fotos e conquistas.\n\nOutras contas cadastradas neste dispositivo não serão afetadas.\n\nDeseja confirmar a exclusão definitiva?"
    );

    if (!confirmDelete) return false;

    if (window.UniFitAPI) {
      window.UniFitAPI.delete('/users/me');
    }

    window.UniFitAuth.deleteCurrentAccount();

    if (window.showUniFitToast) {
      window.showUniFitToast("Sua conta e seus dados pessoais foram excluídos.", "green");
    }
    setTimeout(() => {
      window.location.href = "index.html";
    }, 300);
    return true;
  }
};
