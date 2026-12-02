/* ==========================================================================
   UNIFIT PHYSICAL EVOLUTION, MEASUREMENTS & EXERCISE PROGRESSION v5.2
   - Medidas corporais completas (peso, braços, peito, cintura, quadril, pernas, panturrilha, % gordura)
   - Gráficos dinâmicos baseados estritamente em dados reais
   - Comparação automática entre períodos
   - Filtros temporais de 30, 90, 180 e 365 dias (histórico completo)
   - Galeria privada de fotos isolada por usuário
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
      weight: parseFloat(entry.weight) || 0,
      arm: parseFloat(entry.arm) || 0,
      chest: parseFloat(entry.chest) || 0,
      waist: parseFloat(entry.waist) || 0,
      hips: parseFloat(entry.hips) || 0,
      legs: parseFloat(entry.legs) || 0,
      calves: parseFloat(entry.calves) || 0,
      bodyFat: parseFloat(entry.bodyFat) || 0,
      notes: entry.notes || ""
    };

    if (newEntry.weight <= 0) {
      throw new Error("Informe um peso corporal válido maior que zero.");
    }

    list.push(newEntry);
    list.sort((a, b) => new Date(a.date) - new Date(b.date));

    if (window.UniFitStorage) {
      window.UniFitStorage.set("unifit_measurements", list);
    }

    const user = window.UniFitAuth ? window.UniFitAuth.getCurrentUser() : null;
    if (user && newEntry.weight > 0 && window.UniFitAuth.updateUserProfile) {
      window.UniFitAuth.updateUserProfile({ weight: newEntry.weight });
    }

    if (window.UniFitGamification) {
      window.UniFitGamification.addXP(40, newEntry.id);
    }

    return list;
  }

  static deleteMeasurement(measId) {
    let list = this.getMeasurements();
    list = list.filter(m => m.id !== measId);
    if (window.UniFitStorage) {
      window.UniFitStorage.set("unifit_measurements", list);
    }
    return list;
  }

  // FOTOS DE EVOLUÇÃO (ARMAZENAMENTO LOCAL PRIVADO E ISOLADO POR USUÁRIO)
  static getEvolutionPhotos() {
    return window.UniFitStorage ? window.UniFitStorage.get("unifit_evolution_photos", []) : [];
  }

  static addEvolutionPhoto(photoDataUrl, title = "Registro Corporal") {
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

  static filterDataByDays(list, daysCount = 30) {
    if (!list || list.length === 0) return [];
    if (daysCount >= 365) return list;

    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - daysCount);
    cutoffDate.setHours(0, 0, 0, 0);

    return list.filter(item => {
      const dateStr = item.date || item.completedAt || item.created_at;
      const itemDate = new Date(dateStr && dateStr.length === 10 ? dateStr + "T00:00:00" : dateStr);
      return !isNaN(itemDate.getTime()) && itemDate >= cutoffDate;
    });
  }

  // COMPARAÇÃO ENTRE INÍCIO E FIM DO PERÍODO SELECIONADO
  static getPeriodComparison(daysCount = 30) {
    const allMeas = this.getMeasurements();
    const periodMeas = this.filterDataByDays(allMeas, daysCount);
    const allHistory = window.UniFitStorage ? window.UniFitStorage.get("unifit_history", []) : [];
    const periodHistory = this.filterDataByDays(allHistory, daysCount);

    let weightDeltaText = "Sem dados suficientes no período";
    let waistDeltaText = "-";
    let bodyFatDeltaText = "-";

    if (periodMeas.length >= 2) {
      const first = periodMeas[0];
      const last = periodMeas[periodMeas.length - 1];
      const wDiff = parseFloat((last.weight - first.weight).toFixed(1));
      weightDeltaText = `${wDiff > 0 ? '+' : ''}${wDiff} kg (${first.weight} → ${last.weight} kg)`;

      if (first.waist > 0 && last.waist > 0) {
        const waistDiff = parseFloat((last.waist - first.waist).toFixed(1));
        waistDeltaText = `${waistDiff > 0 ? '+' : ''}${waistDiff} cm`;
      }
      if (first.bodyFat > 0 && last.bodyFat > 0) {
        const bfDiff = parseFloat((last.bodyFat - first.bodyFat).toFixed(1));
        bodyFatDeltaText = `${bfDiff > 0 ? '+' : ''}${bfDiff}%`;
      }
    } else if (periodMeas.length === 1) {
      weightDeltaText = `${periodMeas[0].weight} kg (1 registro)`;
    }

    const periodTonnage = periodHistory.reduce((sum, h) => sum + (h.totalTonnageKg || 0), 0);
    const avgDuration = periodHistory.length > 0
      ? Math.round(periodHistory.reduce((sum, h) => sum + (h.durationMinutes || 0), 0) / periodHistory.length)
      : 0;

    return {
      workoutsCount: periodHistory.length,
      totalTonnageKg: periodTonnage,
      avgDurationMinutes: avgDuration,
      weightDeltaText,
      waistDeltaText,
      bodyFatDeltaText
    };
  }

  static drawEmptyCanvasMessage(canvas, message) {
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#9CA3AF";
    ctx.font = "14px 'Inter', sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(message, canvas.width / 2, canvas.height / 2);
  }

  static renderWeightChart(canvasId, daysCount = 30) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;

    const allData = this.getMeasurements();
    const data = this.filterDataByDays(allData, daysCount);

    if (window.unifitWeightChartInstance) {
      window.unifitWeightChartInstance.destroy();
      window.unifitWeightChartInstance = null;
    }

    if (data.length === 0) {
      this.drawEmptyCanvasMessage(canvas, "Nenhum registro de peso no período selecionado.");
      return;
    }

    if (!window.Chart) {
      this.drawEmptyCanvasMessage(canvas, `Último peso registrado: ${data[data.length - 1].weight} kg`);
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

  static renderVolumeChart(canvasId, daysCount = 30) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;

    const rawHistory = window.UniFitStorage ? window.UniFitStorage.get("unifit_history", []) : [];
    const filteredHistory = this.filterDataByDays(rawHistory, daysCount).slice().reverse();

    if (window.unifitVolumeChartInstance) {
      window.unifitVolumeChartInstance.destroy();
      window.unifitVolumeChartInstance = null;
    }

    if (filteredHistory.length === 0) {
      this.drawEmptyCanvasMessage(canvas, "Nenhum treino concluído no período selecionado.");
      return;
    }

    if (!window.Chart) {
      const total = filteredHistory.reduce((acc, h) => acc + (h.totalTonnageKg || 0), 0);
      this.drawEmptyCanvasMessage(canvas, `Tonelagem acumulada: ${total.toLocaleString("pt-BR")} kg`);
      return;
    }

    const labels = filteredHistory.map(h => new Date(h.date + "T00:00:00").toLocaleDateString("pt-BR", { month: "short", day: "numeric" }));
    const tonnages = filteredHistory.map(h => h.totalTonnageKg);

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

  static getExerciseHistoryDetails(exerciseId) {
    const rawHistory = window.UniFitStorage ? window.UniFitStorage.get("unifit_history", []) : [];
    const entries = [];
    let maxWeightKg = 0;
    let lastWeightKg = 0;
    let lastLoadMode = "total";

    rawHistory.forEach(h => {
      if (h.details && Array.isArray(h.details)) {
        h.details.forEach((d, exIdx) => {
          const matchesId = d.id === exerciseId || (!d.id && d.name && exerciseId && d.name.toLowerCase() === exerciseId.toLowerCase());
          if (matchesId) {
            const weight = parseFloat(d.weightUsed) || 0;
            if (weight > maxWeightKg) maxWeightKg = weight;
            if (entries.length === 0) {
              lastWeightKg = weight;
              lastLoadMode = d.loadMode || "total";
            }
            entries.push({
              historyId: h.id || h.sessionId,
              exerciseIndex: exIdx,
              date: h.date,
              workoutTitle: h.workoutTitle,
              loadMode: d.loadMode || "total",
              weightUsed: weight,
              repsDone: d.repsDone || 10,
              setsCompleted: d.setsCompleted || 0,
              totalSets: d.totalSets || (Array.isArray(d.setsLog) ? d.setsLog.length : 0),
              tonnageKg: d.tonnageKg || 0,
              setsLog: Array.isArray(d.setsLog) ? d.setsLog : [],
              feedback: h.feedback || {}
            });
          }
        });
      }
    });

    return {
      exerciseId,
      sessionsCount: entries.length,
      maxWeightKg,
      lastWeightKg,
      lastLoadMode,
      entries
    };
  }

  static renderExerciseLoadChart(canvasId, exerciseId, daysCount = 90) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;

    if (window.unifitExerciseLoadChartInstance) {
      window.unifitExerciseLoadChartInstance.destroy();
      window.unifitExerciseLoadChartInstance = null;
    }

    const rawHistory = window.UniFitStorage ? window.UniFitStorage.get("unifit_history", []) : [];
    const filteredHistory = this.filterDataByDays(rawHistory, daysCount).slice().reverse();

    const dataPoints = [];
    filteredHistory.forEach(h => {
      if (h.details && Array.isArray(h.details)) {
        const item = h.details.find(d => d.id === exerciseId || (!d.id && d.name && exerciseId && d.name.toLowerCase() === exerciseId.toLowerCase()));
        if (item && (item.weightUsed > 0 || (Array.isArray(item.setsLog) && item.setsLog.some(s => s.completed)))) {
          dataPoints.push({
            date: h.date,
            weight: item.weightUsed,
            reps: item.repsDone || 10
          });
        }
      }
    });

    if (dataPoints.length === 0) {
      this.drawEmptyCanvasMessage(canvas, "Sem registros de carga para este exercício no período.");
      return;
    }

    if (!window.Chart) {
      this.drawEmptyCanvasMessage(canvas, `Última carga: ${dataPoints[dataPoints.length - 1].weight} kg`);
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
}

window.UniFitEvolution = UniFitEvolution;
