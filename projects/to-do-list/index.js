const formEl = document.querySelector(".form");
const inputEl = document.querySelector(".input");
const ulEl = document.querySelector(".list");

let list = JSON.parse(localStorage.getItem("list"));
if (list) {
  list.forEach((task) => {
    toDoList(task);
  });
}

formEl.addEventListener("submit", (event) => {
  event.preventDefault();
  toDoList();
});

function toDoList(task) {
  let newTask = inputEl.value.trim();
  if (task) {
    newTask = task.name;
  }

  if (!newTask && !task) {
    inputEl.focus();
    return;
  }

  const liEl = document.createElement("li");
  if (task && task.checked) {
    liEl.classList.add("checked");
  }

  const taskText = document.createElement("span");
  taskText.className = "task-text";
  taskText.textContent = newTask;
  liEl.appendChild(taskText);

  const actionsDiv = document.createElement("div");
  actionsDiv.className = "actions";

  const checkBtn = document.createElement("button");
  checkBtn.className = "action-btn check-btn";
  checkBtn.innerHTML = '<i class="fas fa-check"></i>';
  checkBtn.type = "button";

  const trashBtn = document.createElement("button");
  trashBtn.className = "action-btn trash-btn";
  trashBtn.innerHTML = '<i class="fas fa-trash"></i>';
  trashBtn.type = "button";

  actionsDiv.appendChild(checkBtn);
  actionsDiv.appendChild(trashBtn);
  liEl.appendChild(actionsDiv);

  ulEl.appendChild(liEl);
  inputEl.value = "";
  inputEl.focus();

  checkBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    liEl.classList.toggle("checked");
    updateLocalStorage();
  });

  trashBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    liEl.style.opacity = "0";
    liEl.style.transform = "translateX(20px)";
    setTimeout(() => {
      liEl.remove();
      updateLocalStorage();
    }, 200);
  });

  updateLocalStorage();
}

function updateLocalStorage() {
  const liEls = document.querySelectorAll("li");
  list = [];
  liEls.forEach((liEl) => {
    const taskText = liEl.querySelector(".task-text");
    list.push({
      name: taskText.textContent,
      checked: liEl.classList.contains("checked"),
    });
  });
  localStorage.setItem("list", JSON.stringify(list));
}
