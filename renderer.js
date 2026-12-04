
const platform = document.getElementById("platform");
const checkBtn = document.getElementById("checkBtn");
const result = document.getElementById("result");

platform.textContent =
    "Operating System: " + window.desktopAPI.platform;

checkBtn.addEventListener("click", () => {
    result.textContent =
        "Success! Your desktop application is working.";
});


const systemInfoBtn =
    document.getElementById("systemInfoBtn");

const systemInfoResult =
    document.getElementById("systemInfoResult");

systemInfoBtn.addEventListener("click", async () => {
    try {
        const data =
            await window.desktopAPI.getSystemInfo();

        const fields = [
            ["Computer Name", data.hostname],
            ["Operating System", data.platform],
            ["Architecture", data.architecture],
            ["OS Version", data.osVersion],
            ["Processor", data.cpu],
            ["Logical Cores", data.logicalCores],
            ["Total RAM", data.totalRam + " GiB"],
            ["Free RAM", data.freeRam + " GiB"],
            ["Uptime", data.uptime + " Hours"]
        ];

        systemInfoResult.replaceChildren();

        fields.forEach(([label, value]) => {
            const item = document.createElement("div");
            item.className = "info-item";

            const heading = document.createElement("small");
            heading.textContent = label;

            const detail = document.createElement("strong");
            detail.textContent = value;

            item.append(heading, detail);
            systemInfoResult.appendChild(item);
        });

    } catch (error) {
        systemInfoResult.textContent =
            "Failed to fetch system information.";

        console.error(error);
    }
});


const selectedPath =
    document.getElementById("selectedPath");

document.getElementById("selectFileBtn")
    .addEventListener("click", async () => {
        try {
            const file =
                await window.desktopAPI.selectFile();

            selectedPath.textContent =
                file || "No file selected.";
        } catch (error) {
            selectedPath.textContent =
                "Unable to open file dialog.";
        }
    });

document.getElementById("selectFolderBtn")
    .addEventListener("click", async () => {
        try {
            const folder =
                await window.desktopAPI.selectFolder();

            selectedPath.textContent =
                folder || "No folder selected.";
        } catch (error) {
            selectedPath.textContent =
                "Unable to open folder dialog.";
        }
    });


document.getElementById("notificationBtn")
    .addEventListener("click", async () => {
        const output =
            document.getElementById("notificationResult");

        try {
            const result =
                await window.desktopAPI.showNotification();

            output.textContent = result.message;
        } catch (error) {
            output.textContent =
                "Failed to request notification.";
        }
    });


const taskTitle =
    document.getElementById("taskTitle");

const taskDescription =
    document.getElementById("taskDescription");

const databaseResult =
    document.getElementById("databaseResult");

const taskList =
    document.getElementById("taskList");

async function loadTasks() {
    try {
        const tasks =
            await window.desktopAPI.getTasks();

        taskList.replaceChildren();

        if (tasks.length === 0) {
            taskList.textContent = "No tasks found.";
            return;
        }

        tasks.forEach((task) => {
            const item = document.createElement("div");
            item.className = "task-item";

            const title = document.createElement("h3");
            title.textContent = task.title;

            const description =
                document.createElement("p");

            description.textContent = task.description;

            const status = document.createElement("span");

            status.className =
                "task-status " + task.status.toLowerCase();

            status.textContent = task.status;

            const statusWrapper = document.createElement("p");

            statusWrapper.appendChild(status);

            const updateBtn =
                document.createElement("button");

            updateBtn.textContent =
                task.status === "PENDING"
                    ? "Complete"
                    : "Reopen";

            updateBtn.addEventListener("click", async () => {
                try {
                    const result =
                        await window.desktopAPI.updateTask({
                            id: task.id,
                            status:
                                task.status === "PENDING"
                                    ? "COMPLETED"
                                    : "PENDING"
                        });

                    databaseResult.textContent =
                        result.success
                            ? "Task updated."
                            : "Task not found.";

                    await loadTasks();
                } catch (error) {
                    databaseResult.textContent =
                        error.message;
                }
            });

            const deleteBtn =
                document.createElement("button");

            deleteBtn.textContent = "Delete";
            deleteBtn.className = "delete-btn";

            deleteBtn.addEventListener("click", async () => {
                if (!confirm("Delete this task?")) return;

                try {
                    const result =
                        await window.desktopAPI.deleteTask(
                            task.id
                        );

                    databaseResult.textContent =
                        result.success
                            ? "Task deleted."
                            : "Task not found.";

                    await loadTasks();
                } catch (error) {
                    databaseResult.textContent =
                        error.message;
                }
            });

            item.append(
                title,
                description,
                statusWrapper,
                updateBtn,
                deleteBtn
            );

            taskList.appendChild(item);
        });

    } catch (error) {
        databaseResult.textContent = error.message;
    }
}

document.getElementById("addTaskBtn")
    .addEventListener("click", async () => {
        try {
            const title = taskTitle.value.trim();

            if (!title) {
                databaseResult.textContent =
                    "Please enter a task title.";
                return;
            }

            const result =
                await window.desktopAPI.addTask({
                    title: title,
                    description: taskDescription.value
                });

            databaseResult.textContent =
                "Task saved. ID: " + result.id;

            taskTitle.value = "";
            taskDescription.value = "";

            await loadTasks();

        } catch (error) {
            databaseResult.textContent = error.message;
        }
    });

document.getElementById("loadTasksBtn")
    .addEventListener("click", loadTasks);

loadTasks();


let messageTimer;

const messageObserver = new MutationObserver(() => {
    clearTimeout(messageTimer);

    if (!databaseResult.textContent.trim()) return;

    messageTimer = setTimeout(() => {
        databaseResult.textContent = "";
    }, 3000);
});

messageObserver.observe(databaseResult, {
    childList: true,
    characterData: true,
    subtree: true
});

