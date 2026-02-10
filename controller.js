/**
 * CONTROLEUR (Controller)
 * -----------------------
 * - Gère les interactions utilisateur
 * - Fait le lien entre la vue (TaskView) et le modèle (TaskModel)
 */

class TaskController {
  /**
   * @param {TaskModel} model - Singleton du modèle
   * @param {TaskView} view - Vue responsable de l'affichage
   * @param {HTMLFormElement} formElement - Formulaire d'ajout de tâche
   * @param {HTMLInputElement} titleInput - Champ texte pour le titre
   * @param {HTMLSelectElement} categorySelect - Liste déroulante de catégories
   * @param {HTMLElement} editModalElement - Conteneur de la modale d'édition
   * @param {HTMLFormElement} editFormElement - Formulaire de modification de tâche
   * @param {HTMLInputElement} editTitleInput - Champ texte pour le titre en modification
   * @param {HTMLSelectElement} editCategorySelect - Liste déroulante pour la catégorie en modification
   * @param {HTMLButtonElement} editCancelButton - Bouton d'annulation de la modale
   */
  constructor(
    model,
    view,
    formElement,
    titleInput,
    categorySelect,
    editModalElement,
    editFormElement,
    editTitleInput,
    editCategorySelect,
    editCancelButton
  ) {
    this.model = model;
    this.view = view;
    this.formElement = formElement;
    this.titleInput = titleInput;
    this.categorySelect = categorySelect;

    // Éléments pour la modification via une modale interne
    this.editModalElement = editModalElement;
    this.editFormElement = editFormElement;
    this.editTitleInput = editTitleInput;
    this.editCategorySelect = editCategorySelect;
    this.editCancelButton = editCancelButton;

    /** @type {number | null} */
    this.currentEditIndex = null;

    // Initialisation des écouteurs d'événements
    this._initEventListeners();

    // Affichage initial des tâches (liste vide)
    this._refreshView();
  }

  /**
   * Initialise les écouteurs sur le formulaire.
   */
  _initEventListeners() {
    this.formElement.addEventListener("submit", (event) => {
      event.preventDefault();
      this._handleAddTask();
    });

    // Gestion des actions sur les tâches (modifier / supprimer)
    this.view.taskListElement.addEventListener("click", (event) => {
      const target = /** @type {HTMLElement} */ (event.target);
      if (!target) {
        return;
      }

      // Suppression
      const deleteButton = target.closest(".task-delete-btn");
      if (deleteButton) {
        const indexValue = deleteButton.dataset.index;
        if (indexValue == null) {
          return;
        }

        const index = Number.parseInt(indexValue, 10);
        if (Number.isNaN(index)) {
          return;
        }

        this._handleDeleteTask(index);
        return;
      }

      // Modification
      const editButton = target.closest(".task-edit-btn");
      if (editButton) {
        const indexValue = editButton.dataset.index;
        if (indexValue == null) {
          return;
        }

        const index = Number.parseInt(indexValue, 10);
        if (Number.isNaN(index)) {
          return;
        }

        this._openEditForm(index);
      }
    });

    // Soumission du formulaire de modification
    if (this.editFormElement) {
      this.editFormElement.addEventListener("submit", (event) => {
        event.preventDefault();
        this._handleEditSubmit();
      });
    }

    // Annulation de la modification
    if (this.editCancelButton) {
      this.editCancelButton.addEventListener("click", (event) => {
        event.preventDefault();
        this._closeEditForm();
      });
    }
  }

  /**
   * Gère l'ajout d'une nouvelle tâche suite à la soumission du formulaire.
   */
  _handleAddTask() {
    const title = this.titleInput.value.trim();
    const category = this.categorySelect.value;

    // Validation très simple côté contrôleur
    if (!title || !category) {
      // Pour ce TP on reste volontairement simple.
      alert("Veuillez saisir un titre et une catégorie.");
      return;
    }

    // Création d'une nouvelle tâche avancée (hérite de Task)
    const newTask = new AdvancedTask(title, category);

    // Ajout au modèle (Singleton)
    this.model.addTask(newTask);

    // Rafraîchissement de l'affichage
    this._refreshView();

    // Réinitialisation du formulaire
    this.formElement.reset();
  }

  /**
   * Gère la suppression d'une tâche via son index.
   * @param {number} index
   */
  _handleDeleteTask(index) {
    this.model.deleteTaskAt(index);
    this._refreshView();
  }

  /**
   * Ouvre la modale de modification et pré-remplit les champs.
   * @param {number} index
   */
  _openEditForm(index) {
    if (
      !this.editModalElement ||
      !this.editTitleInput ||
      !this.editCategorySelect
    ) {
      return;
    }

    const tasks = this.model.getTasks();
    const task = tasks[index];
    if (!task) {
      return;
    }

    this.currentEditIndex = index;
    this.editTitleInput.value = task.title;
    this.editCategorySelect.value = task.category;

    this.editModalElement.classList.add("edit-modal--visible");
    this.editModalElement.setAttribute("aria-hidden", "false");
    this.editTitleInput.focus();
  }

  /**
   * Ferme la modale de modification.
   */
  _closeEditForm() {
    if (!this.editModalElement) {
      return;
    }

    this.editModalElement.classList.remove("edit-modal--visible");
    this.editModalElement.setAttribute("aria-hidden", "true");
    this.currentEditIndex = null;

    if (this.editFormElement) {
      this.editFormElement.reset();
    }
  }

  /**
   * Gère la soumission du formulaire de modification.
   */
  _handleEditSubmit() {
    if (
      this.currentEditIndex === null ||
      !this.editTitleInput ||
      !this.editCategorySelect
    ) {
      return;
    }

    const trimmedTitle = this.editTitleInput.value.trim();
    const trimmedCategory = this.editCategorySelect.value.trim().toLowerCase();

    if (!trimmedTitle || !trimmedCategory) {
      alert("Veuillez saisir un titre et une catégorie.");
      return;
    }

    const allowedCategories = ["travail", "maison", "divers"];
    if (!allowedCategories.includes(trimmedCategory)) {
      alert('Catégorie invalide. Utilisez : "travail", "maison" ou "divers".');
      return;
    }

    // Mise à jour dans le modèle
    this.model.updateTaskAt(this.currentEditIndex, trimmedTitle, trimmedCategory);

    // Rafraîchissement de la vue
    this._refreshView();

    // Animation de succès sur l'élément mis à jour
    this._highlightTask(this.currentEditIndex);

    // Fermeture de la modale
    this._closeEditForm();
  }

  /**
   * Applique une animation de succès à la tâche modifiée.
   * @param {number} index
   */
  _highlightTask(index) {
    const listItem = this.view.taskListElement.querySelector(
      `li.task-item[data-index="${index}"]`
    );

    if (!listItem) {
      return;
    }

    listItem.classList.add("task-item--success");

    listItem.addEventListener(
      "animationend",
      () => {
        listItem.classList.remove("task-item--success");
      },
      { once: true }
    );
  }

  /**
   * Demande au modèle la liste des tâches et met à jour la vue.
   */
  _refreshView() {
    const tasks = this.model.getTasks();
    this.view.renderTasks(tasks);
  }
}

/**
 * Point d'entrée : on attend que le DOM soit prêt.
 */
document.addEventListener("DOMContentLoaded", () => {
  // Récupération des éléments du DOM
  const taskListElement = document.getElementById("task-list");
  const formElement = document.getElementById("task-form");
  const titleInput = document.getElementById("task-title");
  const categorySelect = document.getElementById("task-category");

  // Éléments pour la modale d'édition
  const editModalElement = document.getElementById("edit-modal");
  const editFormElement = document.getElementById("edit-task-form");
  const editTitleInput = document.getElementById("edit-task-title");
  const editCategorySelect = document.getElementById("edit-task-category");
  const editCancelButton = document.getElementById("edit-cancel-button");

  // Récupération de l'instance unique du modèle (Singleton)
  const model = TaskModel.getInstance();

  // Création de la vue
  const view = new TaskView(taskListElement);

  // Création du contrôleur (liaison modèle <-> vue)
  // et initialisation des interactions utilisateur
  new TaskController(
    model,
    view,
    /** @type {HTMLFormElement} */ (formElement),
    /** @type {HTMLInputElement} */ (titleInput),
    /** @type {HTMLSelectElement} */ (categorySelect),
    /** @type {HTMLElement} */ (editModalElement),
    /** @type {HTMLFormElement} */ (editFormElement),
    /** @type {HTMLInputElement} */ (editTitleInput),
    /** @type {HTMLSelectElement} */ (editCategorySelect),
    /** @type {HTMLButtonElement} */ (editCancelButton)
  );
});

