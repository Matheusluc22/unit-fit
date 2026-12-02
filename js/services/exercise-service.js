/* ==========================================================================
   UNIFIT EXERCISE SERVICE - v5.2
   Camada de serviço para consulta, busca, persistência de catálogo e substituição.
   ========================================================================== */

window.UniFitExerciseService = {
  CATALOG_STORAGE_KEY: "unifit_exercises_catalog",

  initCatalog() {
    if (!window.UniFitStorage) return window.EXERCISES_DATABASE || [];
    const saved = window.UniFitStorage.get(this.CATALOG_STORAGE_KEY, null);
    if (saved && Array.isArray(saved) && saved.length > 0) {
      window.EXERCISES_DATABASE = saved;
    } else if (window.EXERCISES_DATABASE && window.EXERCISES_DATABASE.length > 0) {
      window.UniFitStorage.set(this.CATALOG_STORAGE_KEY, window.EXERCISES_DATABASE);
    }
    return window.EXERCISES_DATABASE || [];
  },

  persistCatalog(list) {
    window.EXERCISES_DATABASE = list;
    if (window.UniFitStorage) {
      window.UniFitStorage.set(this.CATALOG_STORAGE_KEY, list);
    }
    return list;
  },

  getAll() {
    this.initCatalog();
    return window.EXERCISES_DATABASE || [];
  },

  getById(id) {
    if (!id) return null;
    return this.getAll().find(ex => ex.id === id) || null;
  },

  getByCategory(category) {
    if (!category || category === "Todos") return this.getAll();
    return this.getAll().filter(ex => ex.category === category);
  },

  search(term) {
    if (!term || !term.trim()) return this.getAll();
    const query = term.toLowerCase().trim();
    return this.getAll().filter(ex =>
      (ex.name || "").toLowerCase().includes(query) ||
      (ex.category || "").toLowerCase().includes(query) ||
      (ex.equipment || "").toLowerCase().includes(query) ||
      (ex.musclesWorkedList && ex.musclesWorkedList.some(m => m.toLowerCase().includes(query)))
    );
  },

  getAlternatives(exerciseId, userInjuries = [], userEquipment = "Academia") {
    const exercise = this.getById(exerciseId);
    if (!exercise) return [];

    let candidates = this.getAll().filter(ex =>
      ex.id !== exerciseId && (
        ex.category === exercise.category ||
        (ex.secondaryMuscles && exercise.secondaryMuscles && ex.secondaryMuscles.some(m => exercise.secondaryMuscles.includes(m)))
      )
    );

    if (userEquipment === "Casa") {
      candidates = candidates.filter(ex => ex.equipment === "Casa" || ex.equipment === "Peso Corporal" || ex.equipment === "Halteres");
    }

    if (window.UniFitAlgorithm && userInjuries.length > 0) {
      candidates = candidates.filter(ex => {
        const check = window.UniFitAlgorithm.isExerciseSafeForInjuries(ex, userInjuries);
        return check.isSafe;
      });
    }

    return candidates;
  }
};
