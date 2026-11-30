
const API = "/api/tasks";
const taskList = document.getElementById("taskList");
const taskForm = document.getElementById("taskForm");

async function loadTasks() {
    try {
        const response = await fetch(API);

        if (!response.ok) {
            throw new Error("Unable to fetch tasks");
        }

        const tasks = await response.json();

        document.getElementById("total").textContent = tasks.length;
        document.getElementById("pending").textContent =
            tasks.filter(t => t.status === "pending").length;
        document.getElementById("progress").textContent =
            tasks.filter(t => t.status === "in-progress").length;
        document.getElementById("completed").textContent =
            tasks.filter(t => t.status === "completed").length;

        taskList.innerHTML = "";

        if (!tasks.length) {
            taskList.textContent = "No tasks yet. Create your first task!";
            return;
        }

        tasks.forEach(task => {
            const item = document.createElement("div");
            item.className = "task";

            const details = document.createElement("div");
            const title = document.createElement("strong");
            const description = document.createElement("p");

            title.textContent = task.title;
            description.textContent = task.description || "No description";

            details.append(title, description);

            const actions = document.createElement("div");
            actions.className = "task-actions";

            const status = document.createElement("select");

            ["pending", "in-progress", "completed"].forEach(value => {
                const option = document.createElement("option");
                option.value = value;
                option.textContent = value;
                option.selected = task.status === value;
                status.appendChild(option);
            });

            status.addEventListener("change", () =>
                updateTask(task.id, { status: status.value })
            );

            const remove = document.createElement("button");
            remove.className = "delete";
            remove.textContent = "Delete";
            remove.addEventListener("click", () => deleteTask(task.id));

            actions.append(status, remove);
            item.append(details, actions);
            taskList.appendChild(item);
        });

    } catch (error) {
        taskList.textContent = "Unable to load tasks. Check backend.";
        console.error(error);
    }
}

async function updateTask(id, data) {
    const response = await fetch(`${API}/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
    });

    if (!response.ok) {
        alert("Unable to update task");
        return;
    }

    loadTasks();
}

async function deleteTask(id) {
    if (!confirm("Delete this task?")) return;

    const response = await fetch(`${API}/${id}`, {
        method: "DELETE"
    });

    if (!response.ok) {
        alert("Unable to delete task");
        return;
    }

    loadTasks();
}

document.getElementById("addBtn").addEventListener("click", () => {
    taskForm.classList.add("visible");
});

document.getElementById("cancelBtn").addEventListener("click", () => {
    taskForm.reset();
    taskForm.classList.remove("visible");
});

taskForm.addEventListener("submit", async event => {
    event.preventDefault();

    const payload = {
        title: document.getElementById("title").value,
        description: document.getElementById("description").value
    };

    const response = await fetch(API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
    });

    if (!response.ok) {
        alert("Unable to create task");
        return;
    }

    taskForm.reset();
    taskForm.classList.remove("visible");
    loadTasks();
});

loadTasks();

