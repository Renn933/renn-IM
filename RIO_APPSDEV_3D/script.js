/* ===== Utility Functions ===== */

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 5);
}

function sanitizeInput(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

function debounce(fn, ms) {
  let timer;
  return function (...args) {
    clearTimeout(timer);
    timer = setTimeout(() => fn.apply(this, args), ms);
  };
}

function formatDate(dateStr) {
  if (!dateStr) return '';
  const date = new Date(dateStr + 'T00:00:00');
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function isOverdue(dateStr) {
  if (!dateStr) return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const due = new Date(dateStr + 'T00:00:00');
  return due < today;
}

function getTodayString() {
  return new Date().toISOString().split('T')[0];
}

/* ===== Task Model ===== */

class Task {
  constructor({ id, title, completed = false, category = 'Personal', priority = 'medium', dueDate = '', createdAt }) {
    this.id = id || generateId();
    this.title = sanitizeInput(title.trim());
    this.completed = completed;
    this.category = category;
    this.priority = priority;
    this.dueDate = dueDate;
    this.createdAt = createdAt || new Date().toISOString();
  }

  toggle() {
    this.completed = !this.completed;
  }

  update({ title, category, priority, dueDate }) {
    if (title !== undefined) this.title = sanitizeInput(title.trim());
    if (category !== undefined) this.category = category;
    if (priority !== undefined) this.priority = priority;
    if (dueDate !== undefined) this.dueDate = dueDate;
  }
}

/* ===== Storage Manager ===== */

const StorageManager = {
  STORAGE_KEY: 'todo_app_tasks',
  THEME_KEY: 'todo_app_theme',

  loadTasks() {
    try {
      const data = localStorage.getItem(this.STORAGE_KEY);
      if (!data) return [];
      const parsed = JSON.parse(data);
      if (!Array.isArray(parsed)) return [];
      return parsed.map(item => new Task(item));
    } catch (e) {
      console.error('Failed to load tasks from localStorage:', e);
      return [];
    }
  },

  saveTasks(tasks) {
    try {
      const serialized = JSON.stringify(tasks);
      localStorage.setItem(this.STORAGE_KEY, serialized);
    } catch (e) {
      if (e.name === 'QuotaExceededError' || e.code === 22) {
        alert('Storage is full. Please delete some tasks to add new ones.');
      } else {
        console.error('Failed to save tasks:', e);
      }
    }
  },

  loadTheme() {
    return localStorage.getItem(this.THEME_KEY) || 'light';
  },

  saveTheme(theme) {
    localStorage.setItem(this.THEME_KEY, theme);
  }
};

/* ===== State Manager ===== */

const StateManager = {
  tasks: [],
  currentFilter: 'all',
  currentCategory: 'all',
  currentSort: 'newest',
  searchQuery: '',
  editingTaskId: null,
  deletingTaskId: null,

  init() {
    this.tasks = StorageManager.loadTasks();
    this.render();
  },

  getFilteredTasks() {
    let filtered = [...this.tasks];

    // Status filter
    if (this.currentFilter === 'active') {
      filtered = filtered.filter(t => !t.completed);
    } else if (this.currentFilter === 'completed') {
      filtered = filtered.filter(t => t.completed);
    }

    // Category filter
    if (this.currentCategory !== 'all') {
      filtered = filtered.filter(t => t.category === this.currentCategory);
    }

    // Search filter
    if (this.searchQuery.trim()) {
      const query = this.searchQuery.trim().toLowerCase();
      filtered = filtered.filter(t => t.title.toLowerCase().includes(query));
    }

    // Sort
    const priorityOrder = { high: 0, medium: 1, low: 2 };
    switch (this.currentSort) {
      case 'newest':
        filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        break;
      case 'oldest':
        filtered.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
        break;
      case 'priority':
        filtered.sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);
        break;
      case 'alphabetical':
        filtered.sort((a, b) => a.title.localeCompare(b.title));
        break;
    }

    return filtered;
  },

  getStats() {
    const total = this.tasks.length;
    const completed = this.tasks.filter(t => t.completed).length;
    return { total, completed };
  },

  addTask(title, category, priority, dueDate) {
    const task = new Task({ title, category, priority, dueDate });
    this.tasks.push(task);
    this.persist();
    return task;
  },

  toggleTask(id) {
    const task = this.tasks.find(t => t.id === id);
    if (task) {
      task.toggle();
      this.persist();
    }
  },

  updateTask(id, data) {
    const task = this.tasks.find(t => t.id === id);
    if (task) {
      task.update(data);
      this.persist();
    }
  },

  deleteTask(id) {
    this.tasks = this.tasks.filter(t => t.id !== id);
    this.persist();
  },

  clearCompleted() {
    this.tasks = this.tasks.filter(t => !t.completed);
    this.persist();
  },

  persist() {
    StorageManager.saveTasks(this.tasks);
    this.render();
  },

  render() {
    renderApp();
  }
};

/* ===== Theme Manager ===== */

const ThemeManager = {
  init() {
    const saved = StorageManager.loadTheme();
    document.documentElement.setAttribute('data-theme', saved);
  },

  toggle() {
    const current = document.documentElement.getAttribute('data-theme');
    const next = current === 'light' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', next);
    StorageManager.saveTheme(next);
  }
};

/* ===== Render Functions ===== */

function renderApp() {
  renderTaskList();
  renderTaskCounter();
  renderEmptyState();
}

function renderTaskList() {
  const list = document.getElementById('taskList');
  const filtered = StateManager.getFilteredTasks();

  if (filtered.length === 0) {
    list.innerHTML = '';
    return;
  }

  list.innerHTML = filtered.map(task => {
    const overdue = !task.completed && isOverdue(task.dueDate);
    const dueDateFormatted = formatDate(task.dueDate);
    const createdDateFormatted = new Date(task.createdAt).toLocaleDateString('en-US', {
      month: 'short', day: 'numeric'
    });

    return `
      <li class="task-item ${task.completed ? 'completed' : ''} ${overdue ? 'overdue' : ''}" data-id="${task.id}">
        <input
          type="checkbox"
          class="task-checkbox"
          ${task.completed ? 'checked' : ''}
          aria-label="${task.completed ? 'Mark as incomplete' : 'Mark as complete'}"
          data-action="toggle"
        >
        <div class="task-content">
          <div class="task-title">${task.title}</div>
          <div class="task-meta">
            <span class="task-badge badge-category">${task.category}</span>
            <span class="task-badge badge-priority-${task.priority}">${task.priority}</span>
            ${task.dueDate ? `<span class="task-due-date ${overdue ? 'overdue' : ''}">📅 ${dueDateFormatted}${overdue ? ' (Overdue!)' : ''}</span>` : ''}
            <span class="task-created-date">Added ${createdDateFormatted}</span>
          </div>
        </div>
        <div class="task-actions">
          <button class="task-action-btn edit-btn" data-action="edit" aria-label="Edit task">✏️</button>
          <button class="task-action-btn delete-btn" data-action="delete" aria-label="Delete task">🗑️</button>
        </div>
      </li>
    `;
  }).join('');
}

function renderTaskCounter() {
  const { total, completed } = StateManager.getStats();
  const counter = document.getElementById('taskCounter');
  if (total === 0) {
    counter.textContent = 'No tasks yet';
  } else {
    counter.textContent = `${completed} of ${total} tasks completed`;
  }
}

function renderEmptyState() {
  const empty = document.getElementById('emptyState');
  const filtered = StateManager.getFilteredTasks();
  const hasTasks = StateManager.tasks.length > 0;

  if (filtered.length === 0 && hasTasks) {
    empty.querySelector('.empty-title').textContent = 'No matching tasks';
    empty.querySelector('.empty-text').textContent = 'Try adjusting your filters or search.';
    empty.classList.add('visible');
  } else if (filtered.length === 0 && !hasTasks) {
    empty.querySelector('.empty-title').textContent = 'No tasks yet';
    empty.querySelector('.empty-text').textContent = 'Add a task above to get started!';
    empty.classList.add('visible');
  } else {
    empty.classList.remove('visible');
  }
}

/* ===== Event Handlers ===== */

// Add Task Form
document.getElementById('taskForm').addEventListener('submit', function (e) {
  e.preventDefault();
  const input = document.getElementById('taskInput');
  const error = document.getElementById('formError');
  const title = input.value.trim();

  if (!title) {
    error.classList.add('visible');
    input.focus();
    return;
  }

  error.classList.remove('visible');

  const category = document.getElementById('categorySelect').value;
  const priority = document.getElementById('prioritySelect').value;
  const dueDate = document.getElementById('dueDateInput').value;

  StateManager.addTask(title, category, priority, dueDate);

  // Reset form
  input.value = '';
  document.getElementById('dueDateInput').value = '';
  input.focus();
});

// Task Input validation on input
document.getElementById('taskInput').addEventListener('input', function () {
  const error = document.getElementById('formError');
  if (this.value.trim()) {
    error.classList.remove('visible');
  }
});

// Task List Event Delegation (toggle, edit, delete)
document.getElementById('taskList').addEventListener('click', function (e) {
  const btn = e.target.closest('[data-action]');
  if (!btn) return;

  const li = btn.closest('.task-item');
  if (!li) return;

  const id = li.dataset.id;
  const action = btn.dataset.action;

  if (action === 'toggle') {
    StateManager.toggleTask(id);
  } else if (action === 'edit') {
    openEditModal(id);
  } else if (action === 'delete') {
    openConfirmModal(id);
  }
});

// Filter buttons (status)
document.querySelectorAll('[data-filter]').forEach(btn => {
  btn.addEventListener('click', function () {
    document.querySelectorAll('[data-filter]').forEach(b => {
      b.classList.remove('active');
      b.setAttribute('aria-selected', 'false');
    });
    this.classList.add('active');
    this.setAttribute('aria-selected', 'true');
    StateManager.currentFilter = this.dataset.filter;
    StateManager.render();
  });
});

// Filter buttons (category)
document.querySelectorAll('[data-category]').forEach(btn => {
  btn.addEventListener('click', function () {
    document.querySelectorAll('[data-category]').forEach(b => {
      b.classList.remove('active');
      b.setAttribute('aria-selected', 'false');
    });
    this.classList.add('active');
    this.setAttribute('aria-selected', 'true');
    StateManager.currentCategory = this.dataset.category;
    StateManager.render();
  });
});

// Sort
document.getElementById('sortSelect').addEventListener('change', function () {
  StateManager.currentSort = this.value;
  StateManager.render();
});

// Search with debounce
document.getElementById('searchInput').addEventListener('input', debounce(function () {
  StateManager.searchQuery = this.value;
  StateManager.render();
}, 300));

// Clear Completed
document.getElementById('clearCompletedBtn').addEventListener('click', function () {
  const { completed } = StateManager.getStats();
  if (completed === 0) return;
  if (confirm(`Are you sure you want to clear all ${completed} completed task(s)?`)) {
    StateManager.clearCompleted();
  }
});

// Theme Toggle
document.getElementById('themeToggle').addEventListener('click', function () {
  ThemeManager.toggle();
});

/* ===== Edit Modal ===== */

const editModal = document.getElementById('editModal');
const editForm = document.getElementById('editForm');
const editTitleInput = document.getElementById('editTitleInput');
const editCategorySelect = document.getElementById('editCategorySelect');
const editPrioritySelect = document.getElementById('editPrioritySelect');
const editDueDateInput = document.getElementById('editDueDateInput');
const editFormError = document.getElementById('editFormError');

function openEditModal(id) {
  const task = StateManager.tasks.find(t => t.id === id);
  if (!task) return;

  StateManager.editingTaskId = id;
  editTitleInput.value = task.title;
  editCategorySelect.value = task.category;
  editPrioritySelect.value = task.priority;
  editDueDateInput.value = task.dueDate;
  editFormError.classList.remove('visible');
  editModal.showModal();
  editTitleInput.focus();
}

function closeEditModal() {
  editModal.close();
  StateManager.editingTaskId = null;
}

editForm.addEventListener('submit', function (e) {
  e.preventDefault();
  const title = editTitleInput.value.trim();

  if (!title) {
    editFormError.classList.add('visible');
    editTitleInput.focus();
    return;
  }

  editFormError.classList.remove('visible');

  StateManager.updateTask(StateManager.editingTaskId, {
    title,
    category: editCategorySelect.value,
    priority: editPrioritySelect.value,
    dueDate: editDueDateInput.value
  });

  closeEditModal();
});

editTitleInput.addEventListener('input', function () {
  if (this.value.trim()) {
    editFormError.classList.remove('visible');
  }
});

// Close edit modal handlers
document.getElementById('editModalClose').addEventListener('click', closeEditModal);
document.getElementById('editCancelBtn').addEventListener('click', closeEditModal);
editModal.addEventListener('click', function (e) {
  if (e.target === this) closeEditModal();
});
editModal.addEventListener('keydown', function (e) {
  if (e.key === 'Escape') closeEditModal();
});

/* ===== Confirm Delete Modal ===== */

const confirmModal = document.getElementById('confirmModal');
const confirmMessage = document.getElementById('confirmMessage');

function openConfirmModal(id) {
  const task = StateManager.tasks.find(t => t.id === id);
  if (!task) return;

  StateManager.deletingTaskId = id;
  confirmMessage.textContent = `Are you sure you want to delete "${task.title}"?`;
  confirmModal.showModal();
}

function closeConfirmModal() {
  confirmModal.close();
  StateManager.deletingTaskId = null;
}

document.getElementById('confirmDeleteBtn').addEventListener('click', function () {
  if (StateManager.deletingTaskId) {
    StateManager.deleteTask(StateManager.deletingTaskId);
  }
  closeConfirmModal();
});

document.getElementById('confirmCancelBtn').addEventListener('click', closeConfirmModal);
document.getElementById('confirmModalClose').addEventListener('click', closeConfirmModal);
confirmModal.addEventListener('click', function (e) {
  if (e.target === this) closeConfirmModal();
});
confirmModal.addEventListener('keydown', function (e) {
  if (e.key === 'Escape') closeConfirmModal();
});

/* ===== Keyboard Shortcuts ===== */

document.addEventListener('keydown', function (e) {
  // Ctrl+Z to undo last deletion (stretch goal - basic implementation)
  if (e.ctrlKey && e.key === 'z') {
    // Could implement undo stack here
    return;
  }
});

/* ===== Cross-tab Sync ===== */

window.addEventListener('storage', function (e) {
  if (e.key === StorageManager.STORAGE_KEY) {
    StateManager.tasks = StorageManager.loadTasks();
    StateManager.render();
  }
  if (e.key === StorageManager.THEME_KEY) {
    document.documentElement.setAttribute('data-theme', e.newValue);
  }
});

/* ===== Init ===== */

ThemeManager.init();
StateManager.init();