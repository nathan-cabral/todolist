const sidebar = document.getElementById("sidebar");
const menuToggle = document.getElementById("menuToggle");
const themeToggle = document.getElementById("themeToggle");
const addTaskButton = document.getElementById("addTaskButton");
const modalBackdrop = document.getElementById("modalBackdrop");
const closeModalButton = document.getElementById("closeModal");
const cancelModalButton = document.getElementById("cancelModal");
const taskForm = document.getElementById("taskForm");
const taskTitle = document.getElementById("taskTitle");
const taskCategory = document.getElementById("taskCategory");
const taskList = document.getElementById("taskList");
const emptyState = document.getElementById("emptyState");
const completedCount = document.getElementById("completedCount");
const remainingCount = document.getElementById("remainingCount");
const pageTitle = document.getElementById("pageTitle");

let tasks = [];

function setTheme(theme) {
  const isDark = theme === "dark";
  document.documentElement.dataset.theme = isDark ? "dark" : "light";
  themeToggle.setAttribute("aria-pressed", String(isDark));
  themeToggle.setAttribute("aria-label", isDark ? "Ativar tema claro" : "Ativar tema escuro");
  themeToggle.querySelector("span").textContent = isDark ? "Tema claro" : "Tema escuro";
}

setTheme(localStorage.getItem("todo-theme") || "light");

themeToggle.addEventListener("click", () => {
  const theme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  setTheme(theme);
  localStorage.setItem("todo-theme", theme);
});

menuToggle.addEventListener("click", () => {
  const isCollapsed = sidebar.classList.toggle("collapsed");
  menuToggle.setAttribute("aria-expanded", String(!isCollapsed));
  menuToggle.setAttribute("aria-label", isCollapsed ? "Abrir menu" : "Fechar menu");
});

document.querySelectorAll(".nav-item").forEach((item) => {
  item.addEventListener("click", () => {
    document.querySelectorAll(".nav-item").forEach((navItem) => {
      navItem.classList.remove("active");
    });
    item.classList.add("active");

    const labels = {
      hoje: "Meu dia",
      perfil: "Perfil",
      dias: "Meus dias",
      listas: "Conjuntos",
    };
    pageTitle.textContent = labels[item.dataset.view];
  });
});

function openModal() {
  modalBackdrop.hidden = false;
  document.body.style.overflow = "hidden";
  window.setTimeout(() => taskTitle.focus(), 50);
}

function closeModal() {
  modalBackdrop.hidden = true;
  document.body.style.overflow = "";
  taskForm.reset();
}

addTaskButton.addEventListener("click", openModal);
closeModalButton.addEventListener("click", closeModal);
cancelModalButton.addEventListener("click", closeModal);

modalBackdrop.addEventListener("click", (event) => {
  if (event.target === modalBackdrop) {
    closeModal();
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !modalBackdrop.hidden) {
    closeModal();
  }
});

function updateCounters() {
  const completed = tasks.filter((task) => task.completed).length;
  completedCount.textContent = completed;
  remainingCount.textContent = tasks.length - completed;
  emptyState.classList.toggle("hidden", tasks.length > 0);
}

taskForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const title = taskTitle.value.trim();
  if (!title) return;

  tasks.push({
    id: Date.now(),
    title,
    category: taskCategory.value,
    completed: false,
  });

  renderTasks();
  closeModal();
});

function renderTasks() {
  taskList.querySelectorAll(".task-item").forEach((item) => item.remove());

  tasks.forEach((task) => {
    const item = document.createElement("article");
    item.className = `task-item${task.completed ? " completed" : ""}`;
    item.dataset.id = String(task.id);

    const check = document.createElement("button");
    check.type = "button";
    check.className = `task-check${task.completed ? " completed" : ""}`;
    check.setAttribute("aria-label", task.completed ? "Marcar como pendente" : "Marcar como concluida");

    const copy = document.createElement("div");
    copy.className = "task-copy";

    const title = document.createElement("strong");
    title.textContent = task.title;

    const category = document.createElement("small");
    category.textContent = task.category;

    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "task-delete";
    remove.setAttribute("aria-label", `Excluir ${task.title}`);
    remove.textContent = "×";

    copy.append(title, category);
    item.append(check, copy, remove);
    taskList.append(item);

    check.addEventListener("click", () => {
      task.completed = !task.completed;
      renderTasks();
    });

    remove.addEventListener("click", () => {
      tasks = tasks.filter((currentTask) => currentTask.id !== task.id);
      renderTasks();
    });
  });

  updateCounters();
}
