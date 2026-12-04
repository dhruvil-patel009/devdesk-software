
(() => {
    let allTasks = [];
    let messageTimer;

    const $ = (id) => document.getElementById(id);

    const form = $("taskForm");
    const formCard = $("taskFormCard");
    const taskList = $("taskList");

    function showMessage(message, isError = false) {
        clearTimeout(messageTimer);

        const output = $("databaseResult");

        output.textContent = message;
        output.style.color = isError
            ? "#f87171"
            : "#4ade80";

        if (!isError) {
            messageTimer = setTimeout(() => {
                output.textContent = "";
            }, 3000);
        }
    }

    async function loadTasks() {
        try {
            allTasks = await window.desktopAPI.getTasks();

            updateStatistics();
            renderTasks();

        } catch (error) {
            showMessage(error.message, true);
        }
    }

    function updateStatistics() {
        $("totalTasks").textContent =
            allTasks.length;

        $("pendingTasks").textContent =
            allTasks.filter(
                t => t.status === "PENDING"
            ).length;

        $("completedTasks").textContent =
            allTasks.filter(
                t => t.status === "COMPLETED"
            ).length;

        $("highPriorityTasks").textContent =
            allTasks.filter(
                t => t.priority === "HIGH" &&
                    t.status === "PENDING"
            ).length;
    }

    function getFilteredTasks() {
        const search =
            $("searchTasks").value.toLowerCase().trim();

        const status = $("statusFilter").value;
        const priority = $("priorityFilter").value;

        return allTasks.filter(task => {
            const matchesSearch =
                task.title.toLowerCase().includes(search) ||
                (task.description || "")
                    .toLowerCase().includes(search);

            const matchesStatus =
                status === "ALL" ||
                task.status === status;

            const matchesPriority =
                priority === "ALL" ||
                task.priority === priority;

            return matchesSearch &&
                matchesStatus &&
                matchesPriority;
        });
    }

    function createElement(tag, text, className) {
        const element = document.createElement(tag);

        if (text !== undefined) {
            element.textContent = text;
        }

        if (className) {
            element.className = className;
        }

        return element;
    }

    function createButton(text, className, callback) {
        const button = createElement(
            "button", text, className
        );

        button.type = "button";
        button.addEventListener("click", callback);

        return button;
    }

    function renderTasks() {
        const tasks = getFilteredTasks();

        taskList.replaceChildren();

        if (tasks.length === 0) {
            taskList.textContent = "No tasks found.";
            return;
        }

        tasks.forEach(task => {
            const card = createElement(
                "article", undefined, "task-item"
            );

            const title = createElement(
                "h3", task.title
            );

            const description = createElement(
                "p", task.description || "No description"
            );

            const priority = createElement(
                "span",
                task.priority,
                "priority-label " +
                task.priority.toLowerCase()
            );

            const status = createElement(
                "span",
                task.status,
                "task-status " +
                task.status.toLowerCase()
            );

            const dueDate = createElement(
                "p",
                "Due: " + (task.due_date || "Not set")
            );

            const labels = createElement(
                "div", undefined, "task-labels"
            );

            labels.append(priority, status);

            const editBtn = createButton(
                "Edit",
                "secondary-btn",
                () => openEditForm(task)
            );

            const completeBtn = createButton(
                task.status === "PENDING"
                    ? "Complete"
                    : "Reopen",
                "complete-btn",
                () => changeStatus(task)
            );

            const deleteBtn = createButton(
                "Delete",
                "delete-btn",
                () => removeTask(task.id)
            );

            const actions = createElement(
                "div", undefined, "task-actions"
            );

            actions.append(
                editBtn,
                completeBtn,
                deleteBtn
            );

            card.append(
                title,
                description,
                labels,
                dueDate,
                actions
            );

            taskList.appendChild(card);
        });
    }

    function openCreateForm() {
        form.reset();

        $("editTaskId").value = "";
        $("formHeading").textContent = "Create Task";

        formCard.hidden = false;

        $("taskTitle").focus();
    }

    function openEditForm(task) {
        $("editTaskId").value = task.id;
        $("taskTitle").value = task.title;

        $("taskDescription").value =
            task.description || "";

        $("taskPriority").value = task.priority;

        $("taskDueDate").value =
            task.due_date || "";

        $("formHeading").textContent = "Edit Task";

        formCard.hidden = false;

        formCard.scrollIntoView({
            behavior: "smooth",
            block: "nearest"
        });

        $("taskTitle").focus();
    }

    function closeForm() {
        form.reset();
        $("editTaskId").value = "";
        formCard.hidden = true;
    }

    form.addEventListener("submit", async (event) => {
        event.preventDefault();

        const submitBtn =
            form.querySelector('button[type="submit"]');

        submitBtn.disabled = true;

        try {
            const id = $("editTaskId").value;

            const data = {
                title: $("taskTitle").value.trim(),
                description: $("taskDescription").value,
                priority: $("taskPriority").value,
                due_date: $("taskDueDate").value || null
            };

            let result;

            if (id) {
                result = await window.desktopAPI.editTask({
                    ...data,
                    id: Number(id)
                });
            } else {
                result =
                    await window.desktopAPI.addTask(data);
            }

            if (!result.success) {
                throw new Error("Unable to save task");
            }

            closeForm();

            showMessage(
                id ? "Task updated." : "Task created."
            );

            await loadTasks();

        } catch (error) {
            showMessage(error.message, true);
        } finally {
            submitBtn.disabled = false;
        }
    });

    async function changeStatus(task) {
        try {
            const result =
                await window.desktopAPI.updateTask({
                    id: task.id,
                    status: task.status === "PENDING"
                        ? "COMPLETED"
                        : "PENDING"
                });

            if (!result.success) {
                throw new Error("Task not found");
            }

            showMessage("Task status updated.");

            await loadTasks();

        } catch (error) {
            showMessage(error.message, true);
        }
    }

    async function removeTask(id) {
        if (!confirm("Delete this task?")) return;

        try {
            const result =
                await window.desktopAPI.deleteTask(id);

            if (!result.success) {
                throw new Error("Task not found");
            }

            if (Number($("editTaskId").value) === id) {
                closeForm();
            }

            showMessage("Task deleted.");

            await loadTasks();

        } catch (error) {
            showMessage(error.message, true);
        }
    }

    $("newTaskBtn").addEventListener(
        "click", openCreateForm
    );

    $("cancelTaskBtn").addEventListener(
        "click", closeForm
    );

    $("searchTasks").addEventListener(
        "input", renderTasks
    );

    $("statusFilter").addEventListener(
        "change", renderTasks
    );

    $("priorityFilter").addEventListener(
        "change", renderTasks
    );

    loadTasks();

})();
