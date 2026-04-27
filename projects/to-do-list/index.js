const taskInput = document.getElementById("taskInput");
const addTaskForm = document.getElementById("addTaskForm");
const taskList = document.getElementById("taskList");
const emptyState = document.getElementById("emptyState");
const searchInput = document.getElementById("searchInput");
const filterTabs = document.querySelectorAll(".filter-tab");
const categorySelect = document.getElementById("categorySelect");
const categoryList = document.getElementById("categoryList");
const addCategoryBtn = document.getElementById("addCategoryBtn");
const categoryModal = document.getElementById("categoryModal");
const newCategoryInput = document.getElementById("newCategoryInput");
const colorOptions = document.querySelectorAll(".color-option");
const cancelCategoryBtn = document.getElementById("cancelCategoryBtn");
const confirmCategoryBtn = document.getElementById("confirmCategoryBtn");
const clearCompletedBtn = document.getElementById("clearCompletedBtn");
const totalCount = document.getElementById("totalCount");
const activeCount = document.getElementById("activeCount");
const completedCount = document.getElementById("completedCount");

let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
let categories = JSON.parse(localStorage.getItem("categories")) || [
  { id: "general", name: "General", color: "#6366f1" },
];
let currentFilter = "all";
let currentCategoryFilter = "all";
let selectedColor = "#6366f1";

function init() {
  renderCategories();
  renderTasks();
  updateStats();
}

function renderCategories() {
  categoryList.innerHTML = "";
  
  const allPill = document.createElement("span");
  allPill.className = `category-pill ${currentCategoryFilter === "all" ? "active" : ""}`;
  allPill.textContent = "All";
  allPill.style.background = currentCategoryFilter === "all" ? "linear-gradient(135deg, #6366f1, #8b5cf6)" : "";
  allPill.addEventListener("click", () => {
    currentCategoryFilter = "all";
    renderCategories();
    renderTasks();
  });
  categoryList.appendChild(allPill);

  categories.forEach((category) => {
    const pill = document.createElement("span");
    pill.className = `category-pill ${currentCategoryFilter === category.id ? "active" : ""}`;
    
    const nameSpan = document.createElement("span");
    nameSpan.textContent = category.name;
    pill.appendChild(nameSpan);
    
    if (category.id !== "general") {
      const deleteIcon = document.createElement("i");
      deleteIcon.className = "fas fa-times delete-cat";
      deleteIcon.addEventListener("click", (e) => {
        e.stopPropagation();
        deleteCategory(category.id);
      });
      pill.appendChild(deleteIcon);
    }

    if (currentCategoryFilter === category.id) {
      pill.style.background = category.color;
    } else {
      pill.style.background = "";
      pill.style.color = category.color;
    }

    pill.addEventListener("click", () => {
      currentCategoryFilter = category.id;
      renderCategories();
      renderTasks();
    });

    categoryList.appendChild(pill);
  });

  categorySelect.innerHTML = "";
  categories.forEach((category) => {
    const option = document.createElement("option");
    option.value = category.id;
    option.textContent = category.name;
    categorySelect.appendChild(option);
  });
}

function addCategory(name, color) {
  const id = "cat_" + Date.now();
  categories.push({ id, name, color });
  saveCategories();
  renderCategories();
}

function deleteCategory(id) {
  if (id === "general") return;
  categories = categories.filter((cat) => cat.id !== id);
  tasks = tasks.map((task) =>
    task.category === id ? { ...task, category: "general" } : task
  );
  if (currentCategoryFilter === id) {
    currentCategoryFilter = "all";
  }
  saveCategories();
  saveTasks();
  renderCategories();
  renderTasks();
}

function saveCategories() {
  localStorage.setItem("categories", JSON.stringify(categories));
}

function getFilteredTasks() {
  let filtered = tasks;

  if (currentFilter === "active") {
    filtered = filtered.filter((t) => !t.completed);
  } else if (currentFilter === "completed") {
    filtered = filtered.filter((t) => t.completed);
  }

  if (currentCategoryFilter !== "all") {
    filtered = filtered.filter((t) => t.category === currentCategoryFilter);
  }

  const searchTerm = searchInput.value.toLowerCase().trim();
  if (searchTerm) {
    filtered = filtered.filter((t) =>
      t.text.toLowerCase().includes(searchTerm)
    );
  }

  return filtered;
}

function renderTasks() {
  const filteredTasks = getFilteredTasks();
  taskList.innerHTML = "";

  if (filteredTasks.length === 0) {
    emptyState.style.display = "block";
    taskList.style.display = "none";
  } else {
    emptyState.style.display = "none";
    taskList.style.display = "block";

    filteredTasks.forEach((task) => {
      const category = categories.find((c) => c.id === task.category);
      const li = document.createElement("li");
      li.className = `task-item ${task.completed ? "completed" : ""}`;
      li.dataset.id = task.id;

      li.innerHTML = `
        <div class="task-checkbox" data-action="toggle">
          <i class="fas fa-check"></i>
        </div>
        <div class="task-content">
          <span class="task-text">${escapeHtml(task.text)}</span>
          ${
            category
              ? `<span class="task-category" style="background: ${category.color}20; color: ${category.color}">${escapeHtml(
                  category.name
                )}</span>`
              : ""
          }
        </div>
        <div class="task-actions">
          <button class="task-btn edit" data-action="edit" title="Edit">
            <i class="fas fa-pen"></i>
          </button>
          <button class="task-btn delete" data-action="delete" title="Delete">
            <i class="fas fa-trash"></i>
          </button>
        </div>
      `;

      taskList.appendChild(li);
    });
  }

  updateStats();
}

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

function addTask(text, category) {
  const task = {
    id: "task_" + Date.now(),
    text: text.trim(),
    category: category || "general",
    completed: false,
    createdAt: new Date().toISOString(),
  };
  tasks.unshift(task);
  saveTasks();
  renderTasks();
}

function toggleTask(id) {
  tasks = tasks.map((task) =>
    task.id === id ? { ...task, completed: !task.completed } : task
  );
  saveTasks();
  renderTasks();
}

function deleteTask(id) {
  const li = taskList.querySelector(`[data-id="${id}"]`);
  if (li) {
    li.classList.add("removing");
    setTimeout(() => {
      tasks = tasks.filter((task) => task.id !== id);
      saveTasks();
      renderTasks();
    }, 200);
  }
}

function editTask(id) {
  const task = tasks.find((t) => t.id === id);
  if (!task) return;

  const newText = prompt("Edit task:", task.text);
  if (newText !== null && newText.trim()) {
    tasks = tasks.map((t) =>
      t.id === id ? { ...t, text: newText.trim() } : t
    );
    saveTasks();
    renderTasks();
  }
}

function saveTasks() {
  localStorage.setItem("tasks", JSON.stringify(tasks));
}

function updateStats() {
  totalCount.textContent = tasks.length;
  activeCount.textContent = tasks.filter((t) => !t.completed).length;
  completedCount.textContent = tasks.filter((t) => t.completed).length;
}

function clearCompleted() {
  if (tasks.some((t) => t.completed)) {
    if (confirm("Clear all completed tasks?")) {
      tasks = tasks.filter((t) => !t.completed);
      saveTasks();
      renderTasks();
    }
  }
}

addTaskForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const text = taskInput.value;
  if (text.trim()) {
    addTask(text, categorySelect.value);
    taskInput.value = "";
    taskInput.focus();
  }
});

searchInput.addEventListener("input", () => {
  renderTasks();
});

filterTabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    filterTabs.forEach((t) => t.classList.remove("active"));
    tab.classList.add("active");
    currentFilter = tab.dataset.filter;
    renderTasks();
  });
});

taskList.addEventListener("click", (e) => {
  const li = e.target.closest(".task-item");
  if (!li) return;

  const id = li.dataset.id;
  const actionBtn = e.target.closest("[data-action]");

  if (actionBtn) {
    const action = actionBtn.dataset.action;
    if (action === "toggle") toggleTask(id);
    if (action === "edit") editTask(id);
    if (action === "delete") deleteTask(id);
  }
});

addCategoryBtn.addEventListener("click", () => {
  categoryModal.classList.add("show");
  newCategoryInput.value = "";
  newCategoryInput.focus();
  selectedColor = "#6366f1";
  colorOptions.forEach((opt) => {
    opt.classList.remove("active");
    if (opt.dataset.color === selectedColor) {
      opt.classList.add("active");
    }
  });
});

cancelCategoryBtn.addEventListener("click", () => {
  categoryModal.classList.remove("show");
});

confirmCategoryBtn.addEventListener("click", () => {
  const name = newCategoryInput.value.trim();
  if (name) {
    addCategory(name, selectedColor);
    categoryModal.classList.remove("show");
  }
});

colorOptions.forEach((option) => {
  option.addEventListener("click", () => {
    colorOptions.forEach((opt) => opt.classList.remove("active"));
    option.classList.add("active");
    selectedColor = option.dataset.color;
  });
});

categoryModal.addEventListener("click", (e) => {
  if (e.target === categoryModal) {
    categoryModal.classList.remove("show");
  }
});

newCategoryInput.addEventListener("keypress", (e) => {
  if (e.key === "Enter") {
    confirmCategoryBtn.click();
  }
});

clearCompletedBtn.addEventListener("click", clearCompleted);

init();
