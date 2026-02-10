/**
 * MODELE (Model)
 * --------------
 * - Définit les classes de données : Task, AdvancedTask
 * - Implémente le Singleton TaskModel qui stocke toutes les tâches
 */

/**
 * Classe de base représentant une tâche simple.
 */
class Task {
  /**
   * @param {string} title - Titre de la tâche
   */
  constructor(title) {
    this.title = title;
    this.createdAt = new Date();
  }
}

/**
 * Classe avancée de tâche, avec une catégorie.
 * Hérite de Task.
 */
class AdvancedTask extends Task {
  /**
   * @param {string} title - Titre de la tâche
   * @param {string} category - Catégorie de la tâche (travail | maison | divers)
   */
  constructor(title, category) {
    super(title); // Appel du constructeur de Task
    this.category = category;
  }
}

/**
 * Singleton représentant le modèle de données des tâches.
 * Contient les méthodes addTask() et getTasks().
 */
class TaskModel {
  constructor() {
    // Empêche la création de plusieurs instances (Singleton)
    if (TaskModel.instance) {
      return TaskModel.instance;
    }

    /** @type {AdvancedTask[]} */
    this.tasks = [];

    TaskModel.instance = this;
  }

  /**
   * Méthode statique pour récupérer l'unique instance du modèle.
   * @returns {TaskModel}
   */
  static getInstance() {
    if (!TaskModel.instance) {
      TaskModel.instance = new TaskModel();
    }
    return TaskModel.instance;
  }

  /**
   * Ajoute une tâche au modèle.
   * @param {AdvancedTask} task
   */
  addTask(task) {
    this.tasks.push(task);
  }

  /**
   * Supprime une tâche par son index dans le tableau.
   * Si l'index est invalide, la méthode ne fait rien.
   * @param {number} index
   */
  deleteTaskAt(index) {
    if (typeof index !== "number") {
      return;
    }

    if (index < 0 || index >= this.tasks.length) {
      return;
    }

    this.tasks.splice(index, 1);
  }

  /**
   * Met à jour une tâche par son index.
   * @param {number} index
   * @param {string} newTitle
   * @param {string} newCategory - "travail" | "maison" | "divers"
   */
  updateTaskAt(index, newTitle, newCategory) {
    if (typeof index !== "number") {
      return;
    }

    if (index < 0 || index >= this.tasks.length) {
      return;
    }

    const task = this.tasks[index];
    if (!task) {
      return;
    }

    if (typeof newTitle === "string" && newTitle.trim() !== "") {
      task.title = newTitle.trim();
    }

    if (typeof newCategory === "string" && newCategory.trim() !== "") {
      task.category = newCategory.trim();
    }
  }

  /**
   * Retourne la liste des tâches.
   * On renvoie une copie pour éviter les modifications directes depuis l'extérieur.
   * @returns {AdvancedTask[]}
   */
  getTasks() {
    return [...this.tasks];
  }
}

