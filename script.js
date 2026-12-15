
// GET HTML ELEMENTS
const taskInput = document.getElementById("taskInput");
const addTaskBtn = document.getElementById("addTaskBtn");
const taskList = document.getElementById("taskList");
const searchInput = document.getElementById("searchInput");
const priorityInput = document.getElementById("priorityInput");

const totalTasks = document.getElementById("totalTasks");
const completedTasks = document.getElementById("completedTasks");
const pendingTasks = document.getElementById("pendingTasks");

const progressText = document.getElementById("progressText");
const progressFill = document.getElementById("progressFill");

const filterButtons = document.querySelectorAll(".filter-btn");

// CURRENT FILTER
let currentFilter = "all";

// LOAD SAVED TASKS
let tasks = [];

try {
    tasks = JSON.parse(localStorage.getItem("tasks")) || [];
} catch (error) {
    tasks = [];
}

// SAVE TASKS
function saveTasks() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
}

// UPDATE DASHBOARD
function updateDashboard() {
    const total = tasks.length;

    const completed = tasks.filter(task => task.completed).length;
    const pending = tasks.filter(task => !task.completed).length;

    const percentage = total === 0
        ? 0
        : Math.round((completed / total) * 100);

    totalTasks.textContent = total;
    completedTasks.textContent = completed;
    pendingTasks.textContent = pending;

    progressText.textContent = percentage + "%";
    progressFill.style.width = percentage + "%";
}

// DISPLAY TASKS
function displayTasks() {
    taskList.innerHTML = "";

    const searchText = searchInput.value.toLowerCase();

    const filteredTasks = tasks.filter(task => {

        const matchesSearch = task.name
            .toLowerCase()
            .includes(searchText);

        // ALL = PENDING TASKS ONLY
        const matchesFilter =
            (currentFilter === "all" && !task.completed) ||
            (currentFilter === "pending" && !task.completed) ||
            (currentFilter === "completed" && task.completed);

        return matchesSearch && matchesFilter;
    });

    // EMPTY MESSAGE
    if (filteredTasks.length === 0) {
        const emptyMessage = document.createElement("li");

        emptyMessage.textContent = "No tasks found.";
        emptyMessage.className = "empty-message";

        taskList.appendChild(emptyMessage);
    }

    // DISPLAY EACH TASK
    filteredTasks.forEach(task => {

        const li = document.createElement("li");

        // TASK NAME
        const taskName = document.createElement("span");

        taskName.textContent = task.name;
        taskName.className = "task-name";

        if (task.completed) {
            taskName.classList.add("completed");
        }

        // PRIORITY
        const priorityLabel = document.createElement("span");

        const priority = task.priority || "Medium";

        priorityLabel.textContent = priority;
        priorityLabel.className =
            "priority " + priority.toLowerCase();

        // COMPLETE / UNDO BUTTON
        const completeBtn = document.createElement("button");

        completeBtn.textContent = task.completed
            ? "Undo"
            : "Complete";

        completeBtn.className = "complete-btn";

        completeBtn.addEventListener("click", () => {

            task.completed = !task.completed;

            saveTasks();
            displayTasks();
        });

        // EDIT BUTTON
        const editBtn = document.createElement("button");

        editBtn.textContent = "Edit";
        editBtn.className = "edit-btn";

        editBtn.addEventListener("click", () => {

            const newName = prompt(
                "Edit your task:",
                task.name
            );

            if (newName !== null && newName.trim() !== "") {

                task.name = newName.trim();

                saveTasks();
                displayTasks();
            }
        });

        // DELETE BUTTON
        const deleteBtn = document.createElement("button");

        deleteBtn.textContent = "Delete";
        deleteBtn.className = "delete-btn";

        deleteBtn.addEventListener("click", () => {

            const confirmDelete = confirm(
                "Are you sure you want to delete this task?"
            );

            if (confirmDelete) {

                const actualIndex = tasks.indexOf(task);

                if (actualIndex !== -1) {
                    tasks.splice(actualIndex, 1);
                }

                saveTasks();
                displayTasks();
            }
        });

        // ADD ELEMENTS
        li.appendChild(taskName);
        li.appendChild(priorityLabel);
        li.appendChild(completeBtn);
        li.appendChild(editBtn);
        li.appendChild(deleteBtn);

        taskList.appendChild(li);
    });

    updateDashboard();
}

// ADD TASK
function addTask() {

    const taskName = taskInput.value.trim();
    const priority = priorityInput.value;

    if (taskName === "") {
        alert("Please enter a task!");
        taskInput.focus();
        return;
    }

    tasks.push({
        name: taskName,
        completed: false,
        priority: priority
    });

    taskInput.value = "";

    saveTasks();
    displayTasks();
}

// ADD BUTTON
addTaskBtn.addEventListener("click", addTask);

// ENTER KEY
taskInput.addEventListener("keydown", function(event) {

    if (event.key === "Enter") {
        addTask();
    }
});

// SEARCH
searchInput.addEventListener("input", displayTasks);

// FILTER BUTTONS
filterButtons.forEach(button => {

    button.addEventListener("click", () => {

        currentFilter = button.dataset.filter;

        filterButtons.forEach(btn => {
            btn.classList.remove("active");
        });

        button.classList.add("active");

        displayTasks();
    });
});

// INITIAL DISPLAY
displayTasks();
