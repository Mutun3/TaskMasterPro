const taskContainer = document.getElementById("tasks");
const inputTask = document.getElementById("new-task");
const formTask = document.querySelector(".task-form");
const filterBtns = document.querySelectorAll(".view-filters button");
const toggleBtn = document.getElementById("mode-toggle");
const pendingCount = document.getElementById("remaining");
const purgeBtn = document.querySelector(".purge");
let currentView = "all";

// Count update
function refreshCount() {
  const pending = taskContainer.querySelectorAll("li:not(.done)").length;
  pendingCount.textContent = `${pending} pending`;
}

// Add task
formTask.addEventListener("submit", e => {
  e.preventDefault();
  const text = inputTask.value.trim();
  if (!text) return;

  const li = document.createElement("li");
  li.setAttribute("draggable", "true");
  li.innerHTML = `
    <div class="task-left">
      <input type="checkbox" class="mark">
      <span class="task-label">${text}</span>
    </div>
    <div class="actions">
      <span class="edit"><i class="fa-solid fa-pen"></i></span>
      <span class="remove"><i class="fa-solid fa-trash"></i></span>
    </div>
  `;
  taskContainer.appendChild(li);
  inputTask.value = "";
  refreshCount();
});

// Handle clicks
taskContainer.addEventListener("click", e => {
  const li = e.target.closest("li");
  if (!li) return;

  if (e.target.closest(".remove")) {
    li.remove();
    refreshCount();
  }

  if (e.target.closest(".edit")) {
    const label = li.querySelector(".task-label");
    const editBtn = li.querySelector(".edit");
    if (!li.classList.contains("editing")) {
      const input = document.createElement("input");
      input.type = "text";
      input.value = label.textContent;
      input.className = "edit-input";
      li.querySelector(".task-left").replaceChild(input, label);
      li.classList.add("editing");
      editBtn.innerHTML = '<i class="fa-solid fa-save"></i>';
      input.focus();
    } else {
      const input = li.querySelector(".edit-input");
      const span = document.createElement("span");
      span.textContent = input.value.trim() || "Untitled";
      span.className = "task-label";
      li.querySelector(".task-left").replaceChild(span, input);
      li.classList.remove("editing");
      editBtn.innerHTML = '<i class="fa-solid fa-pen"></i>';
    }
  }

  if (e.target.matches(".mark")) {
    li.classList.toggle("done", e.target.checked);
    refreshCount();
  }
});

// Filters
filterBtns.forEach(btn => {
  btn.addEventListener("click", () => {
    currentView = btn.dataset.view;
    filterBtns.forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    applyFilter();
  });
});
function applyFilter() {
  const items = taskContainer.querySelectorAll("li");
  items.forEach(task => {
    if (currentView === "all") task.style.display = "flex";
    if (currentView === "pending")
      task.style.display = task.classList.contains("done") ? "none" : "flex";
    if (currentView === "done")
      task.style.display = task.classList.contains("done") ? "flex" : "none";
  });
}

// Purge done tasks
purgeBtn.addEventListener("click", () => {
  document.querySelectorAll("li.done").forEach(task => task.remove());
  refreshCount();
});

// Dark mode
toggleBtn.addEventListener("click", () => {
  document.body.classList.toggle("dark");
  toggleBtn.innerHTML = document.body.classList.contains("dark")
    ? '<i class="fa-solid fa-sun"></i>'
    : '<i class="fa-solid fa-moon"></i>';
});

// Drag and drop
taskContainer.addEventListener("dragstart", e => {
  e.target.classList.add("dragging");
});
taskContainer.addEventListener("dragend", e => {
  e.target.classList.remove("dragging");
});
taskContainer.addEventListener("dragover", e => {
  e.preventDefault();
  const dragging = taskContainer.querySelector(".dragging");
  const afterEl = getAfter(taskContainer, e.clientY);
  if (!afterEl) taskContainer.appendChild(dragging);
  else taskContainer.insertBefore(dragging, afterEl);
});
function getAfter(container, y) {
  const els = [...container.querySelectorAll("li:not(.dragging)")];
  return els.reduce(
    (closest, child) => {
      const box = child.getBoundingClientRect();
      const offset = y - box.top - box.height / 2;
      if (offset < 0 && offset > closest.offset) {
        return { offset, element: child };
      } else return closest;
    },
    { offset: Number.NEGATIVE_INFINITY }
  ).element;
}

// Init
refreshCount();
