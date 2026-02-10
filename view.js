/**
 * VUE (View)
 * ----------
 * - Gère uniquement l'affichage (DOM)
 * - Utilise TaskRenderer et ses classes concrètes
 *   pour afficher les tâches selon leur catégorie.
 */

/**
 * Classe abstraite de rendu de tâche.
 * Elle définit une interface commune via la méthode render(task).
 */
class TaskRenderer {
  constructor() {
    // Empêche l'instanciation directe : classe abstraite
    if (new.target === TaskRenderer) {
      throw new Error("TaskRenderer est une classe abstraite et ne peut pas être instanciée directement.");
    }
  }

  /**
   * Méthode abstraite devant être implémentée dans les classes concrètes.
   * @param {AdvancedTask} task
   * @returns {HTMLLIElement}
   */
  render(task) {
    throw new Error("La méthode abstraite render(task) doit être implémentée dans les sous-classes.");
  }

  /**
   * Méthode utilitaire protégée pour créer un élément DOM commun
   * (utilisé par les classes filles).
   * @param {AdvancedTask} task
   * @param {string} cssClass - Classe CSS spécifique à la catégorie
   * @param {string} labelText - Libellé texte de la catégorie
   * @param {number} index - Position de la tâche dans la liste
   * @returns {HTMLLIElement}
   */
  _createBaseElement(task, cssClass, labelText, index) {
    const li = document.createElement("li");
    li.classList.add("task-item", cssClass);
    li.dataset.index = String(index);

    // Conteneur principal (titre + catégorie)
    const contentWrapper = document.createElement("div");
    contentWrapper.classList.add("task-main");

    const titleSpan = document.createElement("span");
    titleSpan.classList.add("task-item-title");
    titleSpan.textContent = task.title;

    const categorySpan = document.createElement("span");
    categorySpan.classList.add("task-category-label");
    categorySpan.textContent = labelText;

    contentWrapper.appendChild(titleSpan);
    contentWrapper.appendChild(categorySpan);

    // Bouton de modification
    const editButton = document.createElement("button");
    editButton.type = "button";
    editButton.classList.add("task-edit-btn");
    editButton.textContent = "Modifier";
    editButton.dataset.index = String(index);

    // Bouton de suppression
    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.classList.add("task-delete-btn");
    deleteButton.textContent = "Supprimer";
    deleteButton.dataset.index = String(index);

    // Conteneur pour les actions (modifier / supprimer)
    const actionsWrapper = document.createElement("div");
    actionsWrapper.classList.add("task-actions");
    actionsWrapper.appendChild(editButton);
    actionsWrapper.appendChild(deleteButton);

    li.appendChild(contentWrapper);
    li.appendChild(actionsWrapper);

    return li;
  }
}

/**
 * Renderer pour les tâches de la catégorie "travail".
 */
class TravailRenderer extends TaskRenderer {
  /**
   * @param {AdvancedTask} task
   * @param {number} index
   * @returns {HTMLLIElement}
   */
  render(task, index) {
    return this._createBaseElement(task, "task-travail", "Travail", index);
  }
}

/**
 * Renderer pour les tâches de la catégorie "maison".
 */
class MaisonRenderer extends TaskRenderer {
  /**
   * @param {AdvancedTask} task
   * @param {number} index
   * @returns {HTMLLIElement}
   */
  render(task, index) {
    return this._createBaseElement(task, "task-maison", "Maison", index);
  }
}

/**
 * Renderer pour les tâches de la catégorie "divers".
 */
class DiversRenderer extends TaskRenderer {
  /**
   * @param {AdvancedTask} task
   * @param {number} index
   * @returns {HTMLLIElement}
   */
  render(task, index) {
    return this._createBaseElement(task, "task-divers", "Divers", index);
  }
}

/**
 * Vue principale gérant l'affichage de la liste des tâches.
 * Elle ne connaît pas le modèle, elle reçoit simplement un tableau de tâches.
 */
class TaskView {
  /**
   * @param {HTMLElement} taskListElement - Élément UL où les tâches seront affichées
   */
  constructor(taskListElement) {
    this.taskListElement = taskListElement;

    // Instanciation des différents renderers de catégorie
    this.renderers = {
      travail: new TravailRenderer(),
      maison: new MaisonRenderer(),
      divers: new DiversRenderer(),
    };
  }

  /**
   * Efface entièrement la liste affichée.
   */
  _clearList() {
    this.taskListElement.innerHTML = "";
  }

  /**
   * Affiche un message quand aucune tâche n'est présente.
   */
  _renderEmptyState() {
    const li = document.createElement("li");
    li.classList.add("task-empty");
    li.textContent = "Aucune tâche pour le moment.";
    this.taskListElement.appendChild(li);
  }

  /**
   * Affiche une liste de tâches.
   * @param {AdvancedTask[]} tasks
   */
  renderTasks(tasks) {
    this._clearList();

    if (!tasks || tasks.length === 0) {
      this._renderEmptyState();
      return;
    }

    tasks.forEach((task, index) => {
      const renderer = this.renderers[task.category];

      // Sécurité : si la catégorie n'existe pas, on ne casse pas l'affichage
      if (!renderer) {
        // On choisit d'afficher avec un style par défaut (divers)
        const fallbackRenderer = new DiversRenderer();
        const fallbackItem = fallbackRenderer.render(task, index);
        this.taskListElement.appendChild(fallbackItem);
        return;
      }

      const li = renderer.render(task, index);
      this.taskListElement.appendChild(li);
    });
  }
}

