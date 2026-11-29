/* ==========================================================================
   UNIFIT PHYSICAL EVOLUTION, MEASUREMENTS & EXERCISE PROGRESSION v5.0
   Chart.js com filtros dinâmicos (30d, 90d, 180d, 365d), rastreamento de peso,
   tonelagem por treino, progressão de carga por exercício, medidas corporais,
   galeria segura de fotos locais e proteção estrita de privacidade.
   ========================================================================== */

class UniFitEvolution {
  static getMeasurements() {
    return window.UniFitStorage ? window.UniFitStorage.get("unifit_measurements", []) : [];
  }

  static addMeasurement(entry) {
    const list = this.getMeasurements();
    const newEntry = {
      id: "meas_" + Date.now(),
      date: entry.date || new Date().toISOString().split("T")[0],
      weight: parseFloat(entry.weight) || 70,
      arm: parseFloat(entry.arm) || 0,
      chest: parseFloat(entry.chest) || 0,
      waist: parseFloat(entry.waist) || 0,
      hips: parseFloat(entry.hips) || 0,
      legs: parseFloat(entry.legs) || 0,
      calves: parseFloat(entry.calves) || 0,
      bodyFat: parseFloat(entry.bodyFat) || 0,
      notes: entry.notes || ""
    };

    list.push(newEntry);
    list.sort((a, b) => new Date(a.date) - new Date(b.date));

    if (window.UniFitStorage) {
      window.UniFitStorage.set("unifit_measurements", list);
    }

    // Atualiza também o peso do usuário no perfil ativo
    const user = window.UniFitAuth ? window.UniFitAuth.getCurrentUser() : null;
    if (user && newEntry.weight > 0) {
      user.weight = newEntry.weight;
      if (window.UniFitAuth.updateUserProfile) {
        window.UniFitAuth.updateUserProfile(user);
      }
    }

    // Adiciona XP por registro de evolução
    if (window.UniFitGamification) {
      window.UniFitGamification.addXP(40);
    }

    return list;
  }

  // FOTOS DE EVOLUÇÃO (ARMAZENAMENTO LOCAL PRIVADO)
  static getEvolutionPhotos() {
    return window.UniFitStorage ? window.UniFitStorage.get("unifit_evolution_photos", []) : [];
  }

  static addEvolutionPhoto(photoDataUrl, title = "Foto de Evolução") {
    if (!photoDataUrl) return false;
    const photos = this.getEvolutionPhotos();
    const newPhoto = {
      id: "photo_" + Date.now(),
      date: new Date().toISOString().split("T")[0],
      title,
      dataUrl: photoDataUrl
    };
    photos.unshift(newPhoto);
    if (window.UniFitStorage) {
      window.UniFitStorage.set("unifit_evolution_photos", photos);
    }
    return newPhoto;
  }

  static deleteEvolutionPhoto(photoId) {
    let photos = this.getEvolutionPhotos();
    photos = photos.filter(p => p.id !== photoId);
    if (window.UniFitStorage) {
      window.UniFitStorage.set("unifit_evolution_photos", photos);
    }
    return true;
  }

  // FILTRO TEMPORAL (30, 90, 180, 365 dias)
  static filterDataByDays(list, daysCount = 30) {
    if (!list || list.length === 0) return [];
    if (daysCount >= 365) return list;

    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - daysCount);

    return list.filter(item => {
      const itemDate = new Date(item.date || item.completedAt || item.created_at);
      return !isNaN(itemDate.getTime()) && itemDate >= cutoffDate;
    });
  }

  // RENDERIZAÇÃO DO GRÁFICO DE PESO CORPORAL
  static renderWeightChart(canvasId, daysCount = 30) {
    const canvas = document.getElementById(canvasId);
    if (!canvas || !window.Chart) return;

    const allData = this.getMeasurements();
    const data = this.filterDataByDays(allData, daysCount);

    if (window.unifitWeightChartInstance) {
      window.unifitWeightChartInstance.destroy();
    }

    if (data.length === 0) {
      // Exibe estado vazio elegante sem inventar dados
      const ctx = canvas.getContext("2d");
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = "#9CA3AF";
      ctx.font = "14px 'Inter', sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("Nenhum registro de peso no período selecionado.", canvas.width / 2, canvas.height / 2);
      return;
    }

    const labels = data.map(d => new Date(d.date + "T00:00:00").toLocaleDateString("pt-BR", { month: "short", day: "numeric" }));
    const weights = data.map(d => d.weight);

    const ctx = canvas.getContext("2d");
    const gradient = ctx.createLinearGradient(0, 0, 0, 300);
    gradient.addColorStop(0, "rgba(34, 197, 94, 0.35)");
    gradient.addColorStop(1, "rgba(34, 197, 94, 0.0)");

    window.unifitWeightChartInstance = new Chart(canvas, {
      type: "line",
      data: {
        labels: labels,
        datasets: [{
          label: "Peso Corporal (kg)",
          data: weights,
          borderColor: "#4ADE80",
          borderWidth: 3,
          backgroundColor: gradient,
          fill: true,
          tension: 0.35,
          pointBackgroundColor: "#22C55E",
          pointBorderColor: "#FFFFFF",
          pointRadius: 5,
          pointHoverRadius: 7
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: "rgba(15, 23, 42, 0.95)",
            titleColor: "#4ADE80",
            bodyColor: "#FFFFFF",
            borderColor: "rgba(74, 222, 128, 0.3)",
            borderWidth: 1,
            padding: 12,
            callbacks: {
              label: (ctx) => `Peso: ${ctx.parsed.y} kg`
            }
          }
        },
        scales: {
          x: { grid: { color: "rgba(255, 255, 255, 0.05)" }, ticks: { color: "#9CA3AF" } },
          y: { grid: { color: "rgba(255, 255, 255, 0.05)" }, ticks: { color: "#9CA3AF" } }
        }
      }
    });
  }

  // RENDERIZAÇÃO DO GRÁFICO DE TONELAGEM / VOLUME
  static renderVolumeChart(canvasId, daysCount = 30) {
    const canvas = document.getElementById(canvasId);
    if (!canvas || !window.Chart) return;

    const rawHistory = window.UniFitStorage ? window.UniFitStorage.get("unifit_history", []) : [];
    const filteredHistory = this.filterDataByDays(rawHistory, daysCount).slice().reverse();

    if (window.unifitVolumeChartInstance) {
      window.unifitVolumeChartInstance.destroy();
    }

    if (filteredHistory.length === 0) {
      const ctx = canvas.getContext("2d");
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = "#9CA3AF";
      ctx.font = "14px 'Inter', sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("Nenhum treino concluído no período selecionado.", canvas.width / 2, canvas.height / 2);
      return;
    }

    const labels = filteredHistory.map(h => new Date(h.date + "T00:00:00").toLocaleDateString("pt-BR", { month: "short", day: "numeric" }));
    const tonnages = filteredHistory.map(h => h.totalTonnageKg);

    const ctx = canvas.getContext("2d");
    window.unifitVolumeChartInstance = new Chart(canvas, {
      type: "bar",
      data: {
        labels: labels,
        datasets: [{
          label: "Volume Total (kg)",
          data: tonnages,
          backgroundColor: "rgba(74, 222, 128, 0.7)",
          borderColor: "#4ADE80",
          borderWidth: 1,
          borderRadius: 6
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: "rgba(15, 23, 42, 0.95)",
            titleColor: "#4ADE80",
            bodyColor: "#FFFFFF",
            padding: 10,
            callbacks: {
              label: (ctx) => `Tonelagem: ${ctx.parsed.y.toLocaleString("pt-BR")} kg`
            }
          }
        },
        scales: {
          x: { grid: { display: false }, ticks: { color: "#9CA3AF" } },
          y: { grid: { color: "rgba(255, 255, 255, 0.05)" }, ticks: { color: "#9CA3AF" } }
        }
      }
    });
  }

  // GRÁFICO DE PROGRESSÃO DE CARGA POR EXERCÍCIO ESPECÍFICO
  static renderExerciseLoadChart(canvasId, exerciseId, daysCount = 90) {
    const canvas = document.getElementById(canvasId);
    if (!canvas || !window.Chart) return;

    if (window.unifitExerciseLoadChartInstance) {
      window.unifitExerciseLoadChartInstance.destroy();
    }

    const rawHistory = window.UniFitStorage ? window.UniFitStorage.get("unifit_history", []) : [];
    const filteredHistory = this.filterDataByDays(rawHistory, daysCount).slice().reverse();

    const dataPoints = [];
    filteredHistory.forEach(h => {
      if (h.details && Array.isArray(h.details)) {
        const item = h.details.find(d => d.id === exerciseId || (d.name && d.name.toLowerCase() === exerciseId.toLowerCase()));
        if (item && item.weightUsed > 0) {
          dataPoints.push({
            date: h.date,
            weight: item.weightUsed,
            reps: item.repsDone || 10
          });
        }
      }
    });

    if (dataPoints.length === 0) {
      const ctx = canvas.getContext("2d");
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = "#9CA3AF";
      ctx.font = "14px 'Inter', sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("Sem registros de carga para este exercício no período.", canvas.width / 2, canvas.height / 2);
      return;
    }

    const labels = dataPoints.map(d => new Date(d.date + "T00:00:00").toLocaleDateString("pt-BR", { month: "short", day: "numeric" }));
    const loads = dataPoints.map(d => d.weight);

    window.unifitExerciseLoadChartInstance = new Chart(canvas, {
      type: "line",
      data: {
        labels,
        datasets: [{
          label: "Carga Utilizada (kg)",
          data: loads,
          borderColor: "#38BDF8",
          borderWidth: 3,
          backgroundColor: "rgba(56, 189, 248, 0.15)",
          fill: true,
          tension: 0.3,
          pointBackgroundColor: "#0284C7",
          pointBorderColor: "#FFFFFF",
          pointRadius: 5
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: (ctx) => `Carga: ${ctx.parsed.y} kg`
            }
          }
        },
        scales: {
          x: { grid: { color: "rgba(255, 255, 255, 0.05)" }, ticks: { color: "#9CA3AF" } },
          y: { grid: { color: "rgba(255, 255, 255, 0.05)" }, ticks: { color: "#9CA3AF" } }
        }
      }
    });
  }

  // RENDERIZADOR DO CALENDÁRIO MENSAL DE FREQUÊNCIA E STREAKS
  static renderWorkoutCalendar(containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    const history = window.UniFitStorage ? window.UniFitStorage.get("unifit_history", []) : [];
    const workoutDates = new Set(history.map(h => h.date));

    const today = new Date();
    const currentYear = today.getFullYear();
    const currentMonth = today.getMonth();

    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
    const monthName = today.toLocaleDateString("pt-BR", { month: "long", year: "numeric" });

    let calendarHTML = `
      <div class="calendar-header" style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;">
        <h4 style="text-transform: capitalize; font-size: 1.1rem; color: #FFFFFF;"><i class="fa-regular fa-calendar-days" style="color: #4ADE80; margin-right: 8px;"></i> ${monthName}</h4>
        <span class="badge badge-green"><i class="fa-solid fa-fire"></i> ${history.length} Treinos Concluídos</span>
      </div>
      <div class="calendar-grid" style="display: grid; grid-template-columns: repeat(7, 1fr); gap: 6px; text-align: center;">
        <div style="font-weight: 600; font-size: 0.75rem; color: #9CA3AF;">Dom</div>
        <div style="font-weight: 600; font-size: 0.75rem; color: #9CA3AF;">Seg</div>
        <div style="font-weight: 600; font-size: 0.75rem; color: #9CA3AF;">Ter</div>
        <div style="font-weight: 600; font-size: 0.75rem; color: #9CA3AF;">Qua</div>
        <div style="font-weight: 600; font-size: 0.75rem; color: #9CA3AF;">Qui</div>
        <div style="font-weight: 600; font-size: 0.75rem; color: #9CA3AF;">Sex</div>
        <div style="font-weight: 600; font-size: 0.75rem; color: #9CA3AF;">Sáb</div>
    `;

    for (let day = 1; day <= daysInMonth; day++) {
      const dayStr = `${currentYear}-${String(currentMonth + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
      const isCompleted = workoutDates.has(dayStr);
      const isToday = day === today.getDate();

      let dayStyle = "background: rgba(30, 41, 59, 0.4); color: #9CA3AF; border-radius: 8px; padding: 10px 0; font-weight: 500;";
      let statusIcon = "";

      if (isCompleted) {
        dayStyle = "background: rgba(74, 222, 128, 0.2); border: 1px solid #4ADE80; color: #4ADE80; border-radius: 8px; padding: 10px 0; font-weight: 700;";
        statusIcon = `<i class="fa-solid fa-check" style="font-size: 0.7rem; display: block; margin-top: 2px;"></i>`;
      } else if (isToday) {
        dayStyle = "background: rgba(59, 130, 246, 0.2); border: 1px solid #3B82F6; color: #60A5FA; border-radius: 8px; padding: 10px 0; font-weight: 700;";
      }

      calendarHTML += `
        <div style="${dayStyle}">
          <div>${day}</div>
          ${statusIcon}
        </div>
      `;
    }

    calendarHTML += `</div>`;
    container.innerHTML = calendarHTML;
  }
}

window.UniFitEvolution = UniFitEvolution;
