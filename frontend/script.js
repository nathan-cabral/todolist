const sidebar = document.getElementById("sidebar");
const menuToggle = document.getElementById("menuToggle");
const themeToggle = document.getElementById("themeToggle");
const addTaskButton = document.getElementById("addTaskButton");
const topbarActions = document.getElementById("topbarActions");
const emptyAddTaskButtonSlot = document.getElementById("emptyAddTaskButtonSlot");
const modalBackdrop = document.getElementById("modalBackdrop");
const closeModalButton = document.getElementById("closeModal");
const cancelModalButton = document.getElementById("cancelModal");
const taskForm = document.getElementById("taskForm");
const taskTitle = document.getElementById("taskTitle");
const taskPriority = document.getElementById("taskPriority");
const taskTimerOptions = document.getElementById("taskTimerOptions");
const taskTimerDuration = document.getElementById("taskTimerDuration");
const taskTimerToggle = document.getElementById("taskTimerToggle");
const taskList = document.getElementById("taskList");
const emptyState = document.getElementById("emptyState");
const summary = document.getElementById("summary");
const taskPanel = document.querySelector(".task-panel");
const content = document.querySelector(".content");
const completedCount = document.getElementById("completedCount");
const remainingCount = document.getElementById("remainingCount");
const pageTitle = document.getElementById("pageTitle");
const taskDetailBackdrop = document.getElementById("taskDetailBackdrop");
const closeTaskDetailButton = document.getElementById("closeTaskDetail");
const taskDetailForm = document.getElementById("taskDetailForm");
const detailTaskTitle = document.getElementById("detailTaskTitle");
const detailTaskPriority = document.getElementById("detailTaskPriority");
const detailTimerToggle = document.getElementById("detailTimerToggle");
const timerControls = document.getElementById("timerControls");
const timerDuration = document.getElementById("timerDuration");
const timerDisplay = document.getElementById("timerDisplay");
const timerStatus = document.getElementById("timerStatus");
const timerStartPause = document.getElementById("timerStartPause");
const timerStartPauseLabel = document.getElementById("timerStartPauseLabel");
const timerReset = document.getElementById("timerReset");
const deleteTaskButton = document.getElementById("deleteTask");
const focusBackdrop = document.getElementById("focusBackdrop");
const closeFocusViewButton = document.getElementById("closeFocusView");
const focusTaskTitle = document.getElementById("focusTaskTitle");
const focusTimerDisplay = document.getElementById("focusTimerDisplay");
const focusTimerStatus = document.getElementById("focusTimerStatus");
const focusTimerToggle = document.getElementById("focusTimerToggle");
const focusTimerToggleLabel = document.getElementById("focusTimerToggleLabel");
const focusTimerReset = document.getElementById("focusTimerReset");
const toast = document.getElementById("toast");

const priorityLabels = {
  low: "Prioridade baixa",
  medium: "Prioridade média",
  high: "Prioridade alta",
};

let tasks = [];
let nextTaskId = 1;
let selectedTaskId = null;
let timerInterval = null;
let toastTimeout = null;
let isTaskTimerEnabled = false;
let focusTaskId = null;

function positionAddTaskButton() {
  const isEmpty = tasks.length === 0;
  const target = isEmpty ? emptyAddTaskButtonSlot : topbarActions;
  target.append(addTaskButton);
  addTaskButton.classList.toggle("add-task-button--empty", isEmpty);
}

positionAddTaskButton();

function setTheme(theme) {
  const isDark = theme === "dark";
  document.documentElement.dataset.theme = isDark ? "dark" : "light";
  themeToggle.setAttribute("aria-pressed", String(isDark));
  themeToggle.setAttribute("aria-label", "Mudar tema");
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

document.querySelectorAll(".nav-item[data-view]").forEach((item) => {
  item.addEventListener("click", () => {
    document.querySelectorAll(".nav-item[data-view]").forEach((navItem) => {
      navItem.classList.remove("active");
    });
    item.classList.add("active");

    const labels = {
      hoje: "Meu dia",
      perfil: "Perfil",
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
  isTaskTimerEnabled = false;
  taskTimerToggle.setAttribute("aria-expanded", "false");
  taskTimerToggle.setAttribute("aria-pressed", "false");
  taskTimerToggle.querySelector(".timer-config-indicator").textContent = "+";
  taskTimerOptions.hidden = true;
  taskTimerDuration.disabled = true;
}

addTaskButton.addEventListener("click", openModal);
closeModalButton.addEventListener("click", closeModal);
cancelModalButton.addEventListener("click", closeModal);

taskTimerToggle.addEventListener("click", () => {
  isTaskTimerEnabled = !isTaskTimerEnabled;
  taskTimerToggle.setAttribute("aria-expanded", String(isTaskTimerEnabled));
  taskTimerToggle.setAttribute("aria-pressed", String(isTaskTimerEnabled));
  taskTimerToggle.querySelector(".timer-config-indicator").textContent = isTaskTimerEnabled ? "✓" : "+";
  taskTimerOptions.hidden = !isTaskTimerEnabled;
  taskTimerDuration.disabled = !isTaskTimerEnabled;
  if (isTaskTimerEnabled) {
    taskTimerDuration.focus();
  }
});

modalBackdrop.addEventListener("click", (event) => {
  if (event.target === modalBackdrop) {
    closeModal();
  }
});

function getTask(taskId) {
  return tasks.find((task) => task.id === taskId);
}

function getRemainingSeconds(task) {
  if (task.timerRunning) {
    return Math.max(0, Math.ceil((task.timerEndsAt - Date.now()) / 1000));
  }
  if (task.remainingSeconds !== null) {
    return task.remainingSeconds;
  }
  return task.timerDuration * 60;
}

function formatTime(seconds) {
  const minutes = Math.floor(seconds / 60).toString().padStart(2, "0");
  const remaining = (seconds % 60).toString().padStart(2, "0");
  return `${minutes}:${remaining}`;
}

function updateCounters() {
  const completed = tasks.filter((task) => task.completed).length;
  completedCount.textContent = completed;
  remainingCount.textContent = tasks.length - completed;
  emptyState.classList.toggle("hidden", tasks.length > 0);
  summary.classList.toggle("hidden", tasks.length === 0);
  content.classList.toggle("is-empty", tasks.length === 0);
  taskPanel.classList.toggle("is-empty", tasks.length === 0);
  positionAddTaskButton();
}

taskForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const title = taskTitle.value.trim();
  if (!title) {
    taskTitle.focus();
    return;
  }

  tasks.push({
    id: nextTaskId++,
    title,
    priority: taskPriority.value,
    completed: false,
    hasTimer: isTaskTimerEnabled,
    timerDuration: isTaskTimerEnabled ? Number(taskTimerDuration.value) : 25,
    remainingSeconds: null,
    timerEndsAt: null,
    timerRunning: false,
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
    check.setAttribute("aria-label", task.completed ? "Marcar como pendente" : "Marcar como concluída");
    check.setAttribute("aria-pressed", String(task.completed));

    const open = document.createElement("button");
    open.type = "button";
    open.className = "task-open";
    open.setAttribute("aria-label", `Visualizar tarefa: ${task.title}`);

    const copy = document.createElement("span");
    copy.className = "task-copy";

    const title = document.createElement("strong");
    title.textContent = task.title;
    copy.append(title);

    if (task.priority !== "none") {
      const priority = document.createElement("span");
      priority.className = `priority-badge priority-${task.priority}`;
      priority.textContent = priorityLabels[task.priority];
      copy.append(priority);
    }

    if (task.timerRunning) {
      const timerBadge = document.createElement("span");
      timerBadge.className = "priority-badge task-timer-badge";
      timerBadge.textContent = `Timer ${formatTime(getRemainingSeconds(task))}`;
      copy.append(timerBadge);
    }

    open.append(copy);
    open.addEventListener("click", () => openTaskDetails(task.id));

    let timerButton = null;
    if (task.hasTimer) {
      timerButton = document.createElement("button");
      timerButton.type = "button";
      timerButton.className = "task-timer-toggle";
      timerButton.dataset.running = String(task.timerRunning);
      timerButton.disabled = task.completed;
      timerButton.setAttribute(
        "aria-label",
        task.timerRunning ? `Pausar timer de ${task.title}` : `Iniciar timer de ${task.title}`,
      );
      timerButton.innerHTML = '<svg class="task-timer-play" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4v16l13-8-13-8Z"/></svg><svg class="task-timer-pause" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM15 5h4v14h-4z"/></svg>';
      timerButton.addEventListener("click", () => toggleTaskTimer(task, false, true));
    }

    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "task-delete";
    remove.setAttribute("aria-label", `Excluir ${task.title}`);
    remove.textContent = "×";
    remove.addEventListener("click", () => deleteTask(task.id));

    item.append(check, open);
    if (timerButton) {
      item.append(timerButton);
    }
    item.append(remove);
    taskList.append(item);

    check.addEventListener("click", () => {
      task.completed = !task.completed;
      if (task.completed) {
        if (task.timerRunning) {
          task.remainingSeconds = getRemainingSeconds(task);
        }
        task.timerRunning = false;
        task.timerEndsAt = null;
      }
      syncTimerInterval();
      renderTasks();
      if (selectedTaskId === task.id) {
        renderTaskDetails(task);
      }
    });
  });

  updateCounters();
}

function openTaskDetails(taskId) {
  const task = getTask(taskId);
  if (!task) return;

  selectedTaskId = taskId;
  renderTaskDetails(task);
  taskDetailBackdrop.hidden = false;
  document.body.style.overflow = "hidden";
}

function renderTaskDetails(task) {
  detailTaskTitle.value = task.title;
  detailTaskPriority.value = task.priority;
  detailTimerToggle.setAttribute("aria-expanded", String(task.hasTimer));
  detailTimerToggle.setAttribute("aria-pressed", String(task.hasTimer));
  detailTimerToggle.querySelector(".timer-config-indicator").textContent = task.hasTimer ? "✓" : "+";
  timerControls.hidden = !task.hasTimer;
  timerDuration.value = task.timerDuration;
  timerDuration.disabled = !task.hasTimer || task.timerRunning;
  timerDisplay.textContent = formatTime(getRemainingSeconds(task));
  timerStartPause.dataset.running = String(task.timerRunning);
  timerStartPauseLabel.textContent = task.timerRunning ? "Pausar" : "Iniciar";
  timerStartPause.disabled = task.completed || !task.hasTimer;
  timerReset.disabled = !task.hasTimer;

  if (task.completed) {
    timerStatus.textContent = "Tarefa concluída.";
  } else if (!task.hasTimer) {
    timerStatus.textContent = "Ative o timer para definir um tempo.";
  } else if (task.timerRunning) {
    timerStatus.textContent = "Timer em andamento.";
  } else if (task.remainingSeconds !== null) {
    timerStatus.textContent = "Timer pausado.";
  } else {
    timerStatus.textContent = "Defina o tempo e inicie quando quiser.";
  }
}

function renderFocusView(task) {
  focusTaskTitle.textContent = task.title;
  focusTimerDisplay.textContent = task.hasTimer ? formatTime(getRemainingSeconds(task)) : "--:--";
  focusTimerToggle.dataset.running = String(task.timerRunning);
  focusTimerToggleLabel.textContent = task.timerRunning ? "Pausar" : "Iniciar";
  focusTimerToggle.disabled = task.completed || !task.hasTimer;
  focusTimerReset.disabled = task.completed || !task.hasTimer;

  if (task.completed) {
    focusTimerStatus.textContent = "Tempo encerrado. Tarefa concluída!";
  } else if (!task.hasTimer) {
    focusTimerStatus.textContent = "Adicione um timer para começar.";
  } else if (task.timerRunning) {
    focusTimerStatus.textContent = "Timer em andamento. Continue focando!";
  } else if (task.remainingSeconds !== null) {
    focusTimerStatus.textContent = "Timer pausado. Retome quando quiser.";
  } else {
    focusTimerStatus.textContent = "Pronto para começar?";
  }
}

function openFocusView(task) {
  focusTaskId = task.id;
  renderFocusView(task);
  focusBackdrop.hidden = false;
  document.body.style.overflow = "hidden";
}

function closeFocusView() {
  focusBackdrop.hidden = true;
  document.body.style.overflow = "";
  focusTaskId = null;
}

function closeTaskDetails() {
  taskDetailBackdrop.hidden = true;
  document.body.style.overflow = "";
  selectedTaskId = null;
}

closeTaskDetailButton.addEventListener("click", closeTaskDetails);
closeFocusViewButton.addEventListener("click", closeFocusView);
taskDetailBackdrop.addEventListener("click", (event) => {
  if (event.target === taskDetailBackdrop) {
    closeTaskDetails();
  }
});
focusBackdrop.addEventListener("click", (event) => {
  if (event.target === focusBackdrop) {
    closeFocusView();
  }
});

detailTimerToggle.addEventListener("click", () => {
  const task = getTask(selectedTaskId);
  if (!task) return;

  task.hasTimer = !task.hasTimer;
  if (!task.hasTimer) {
    task.timerRunning = false;
    task.remainingSeconds = null;
    task.timerEndsAt = null;
  } else {
    task.timerDuration = Number(timerDuration.value) || task.timerDuration;
  }

  syncTimerInterval();
  renderTaskDetails(task);
  renderTasks();
});

taskDetailForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const task = getTask(selectedTaskId);
  if (!task) return;

  const title = detailTaskTitle.value.trim();
  if (!title) {
    detailTaskTitle.focus();
    return;
  }

  if (task.hasTimer && !timerDuration.reportValidity()) return;

  task.title = title;
  task.priority = detailTaskPriority.value;
  if (!task.hasTimer) {
    task.timerRunning = false;
    task.remainingSeconds = null;
    task.timerEndsAt = null;
  } else if (!task.timerRunning) {
    task.timerDuration = Number(timerDuration.value);
    if (task.remainingSeconds !== null && !task.completed) {
      task.remainingSeconds = task.timerDuration * 60;
    }
  }

  renderTasks();
  closeTaskDetails();
  openFocusView(task);
});

function toggleTaskTimer(task, useDetailDuration, showFocusOnStart) {
  if (!task || !task.hasTimer || task.completed) return;

  const wasRunning = task.timerRunning;
  if (wasRunning) {
    task.remainingSeconds = getRemainingSeconds(task);
    task.timerRunning = false;
    task.timerEndsAt = null;
  } else {
    if (useDetailDuration) {
      if (!timerDuration.reportValidity()) return;
      task.timerDuration = Number(timerDuration.value);
    }
    if (task.remainingSeconds === null || task.remainingSeconds <= 0) {
      task.remainingSeconds = task.timerDuration * 60;
    }
    task.timerEndsAt = Date.now() + task.remainingSeconds * 1000;
    task.timerRunning = true;
  }

  syncTimerInterval();
  if (selectedTaskId === task.id) {
    renderTaskDetails(task);
  }
  renderTasks();
  if (!wasRunning && showFocusOnStart) {
    if (!taskDetailBackdrop.hidden) {
      closeTaskDetails();
    }
    openFocusView(task);
  } else if (focusTaskId === task.id) {
    renderFocusView(task);
  }
}

timerStartPause.addEventListener("click", () => {
  const task = getTask(selectedTaskId);
  toggleTaskTimer(task, true, true);
});

focusTimerToggle.addEventListener("click", () => {
  const task = getTask(focusTaskId);
  toggleTaskTimer(task, false, false);
});

timerReset.addEventListener("click", () => {
  const task = getTask(selectedTaskId);
  if (!task || !task.hasTimer) return;

  task.timerRunning = false;
  task.remainingSeconds = null;
  task.timerEndsAt = null;
  syncTimerInterval();
  renderTaskDetails(task);
  renderTasks();
});

focusTimerReset.addEventListener("click", () => {
  const task = getTask(focusTaskId);
  if (!task || !task.hasTimer || task.completed) return;

  task.timerRunning = false;
  task.remainingSeconds = null;
  task.timerEndsAt = null;
  syncTimerInterval();
  renderFocusView(task);
  renderTasks();
});

function syncTimerInterval() {
  const hasRunningTimer = tasks.some((task) => task.timerRunning);
  if (hasRunningTimer && timerInterval === null) {
    timerInterval = window.setInterval(updateRunningTimers, 1000);
  } else if (!hasRunningTimer && timerInterval !== null) {
    window.clearInterval(timerInterval);
    timerInterval = null;
  }
}

function updateRunningTimers() {
  const completedTasks = [];

  tasks.forEach((task) => {
    if (!task.timerRunning) return;

    const remaining = getRemainingSeconds(task);
    if (remaining === 0) {
      task.remainingSeconds = 0;
      task.timerEndsAt = null;
      task.timerRunning = false;
      task.completed = true;
      completedTasks.push(task);
    }
  });

  syncTimerInterval();
  renderTasks();

  const selectedTask = getTask(selectedTaskId);
  if (selectedTask) {
    renderTaskDetails(selectedTask);
  }
  const focusedTask = getTask(focusTaskId);
  if (focusedTask) {
    renderFocusView(focusedTask);
  }

  if (completedTasks.length === 1) {
    showToast(`Tempo encerrado: "${completedTasks[0].title}" foi concluída.`);
  } else if (completedTasks.length > 1) {
    showToast(`${completedTasks.length} tarefas foram concluídas pelo timer.`);
  }
}

function deleteTask(taskId) {
  tasks = tasks.filter((task) => task.id !== taskId);
  if (selectedTaskId === taskId) {
    closeTaskDetails();
  }
  if (focusTaskId === taskId) {
    closeFocusView();
  }
  syncTimerInterval();
  renderTasks();
}

deleteTaskButton.addEventListener("click", () => {
  if (selectedTaskId !== null) {
    deleteTask(selectedTaskId);
  }
});

function showToast(message) {
  toast.textContent = message;
  toast.hidden = false;
  window.clearTimeout(toastTimeout);
  toastTimeout = window.setTimeout(() => {
    toast.hidden = true;
  }, 4500);
}

document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  if (!focusBackdrop.hidden) {
    closeFocusView();
  } else if (!taskDetailBackdrop.hidden) {
    closeTaskDetails();
  } else if (!modalBackdrop.hidden) {
    closeModal();
  }
});
