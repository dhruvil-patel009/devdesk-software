const database = require("./database");

console.log("Node Version:", process.versions.node);

try {
    require("node:sqlite");
    console.log("SQLite is available");
} catch (error) {
    console.log("SQLite is not available");
}

const {
    app,
    BrowserWindow,
    ipcMain,
    dialog,
    Menu,
    Notification
} = require("electron");

const path = require("node:path");
const os = require("node:os");

function createWindow() {
    const win = new BrowserWindow({
        width: 1100,
        height: 700,
        minWidth: 800,
        minHeight: 500,
        title: "DevDesk",
        webPreferences: {
            preload: path.join(__dirname, "preload.js"),
            contextIsolation: true,
            nodeIntegration: false,
            sandbox: true
        }
    });

    win.loadFile("index.html");
}


function createMenu() {
    const template = [
        {
            label: "File",
            submenu: [
                {
                    label: "Open File",
                    accelerator: "CmdOrCtrl+O",
                    click: async () => {
                        const win =
                            BrowserWindow.getFocusedWindow();

                        if (!win) return;

                        const result =
                            await dialog.showOpenDialog(win, {
                                properties: ["openFile"]
                            });

                        if (!result.canceled) {
                            await dialog.showMessageBox(win, {
                                type: "info",
                                title: "Selected File",
                                message: result.filePaths[0]
                            });
                        }
                    }
                },
                { type: "separator" },
                { role: "quit", label: "Exit" }
            ]
        },
        {
            label: "Edit",
            submenu: [
                { role: "undo" },
                { role: "redo" },
                { type: "separator" },
                { role: "cut" },
                { role: "copy" },
                { role: "paste" }
            ]
        },
        {
            label: "View",
            submenu: [
                { role: "reload" },
                { role: "toggleDevTools" },
                { type: "separator" },
                { role: "zoomIn" },
                { role: "zoomOut" },
                { role: "resetZoom" },
                { role: "togglefullscreen" }
            ]
        },
        {
            label: "Help",
            submenu: [
                {
                    label: "About DevDesk",
                    click: () => {
                        dialog.showMessageBox({
                            type: "info",
                            title: "About DevDesk",
                            message: "DevDesk",
                            detail:
                                "Version 1.0.0\n" +
                                "Built with Electron.js"
                        });
                    }
                }
            ]
        }
    ];

    const menu = Menu.buildFromTemplate(template);

    Menu.setApplicationMenu(menu);
}

// System Information IPC
ipcMain.handle("get-system-info", () => {
    return {
        hostname: os.hostname(),
        platform: os.platform(),
        architecture: os.arch(),
        osVersion: os.release(),
        cpu: os.cpus()[0]?.model || "Unknown",
        logicalCores: os.cpus().length,
        totalRam: (
            os.totalmem() / 1024 ** 3
        ).toFixed(2),
        freeRam: (
            os.freemem() / 1024 ** 3
        ).toFixed(2),
        uptime: (
            os.uptime() / 3600
        ).toFixed(2)
    };
});

ipcMain.handle("select-file", async (event) => {
    const win =
        BrowserWindow.fromWebContents(event.sender);

    const result = await dialog.showOpenDialog(win, {
        title: "Select a File",
        properties: ["openFile"],
        filters: [
            {
                name: "All Files",
                extensions: ["*"]
            }
        ]
    });

    if (result.canceled) {
        return null;
    }

    return result.filePaths[0];
});

ipcMain.handle("select-folder", async (event) => {
    const win =
        BrowserWindow.fromWebContents(event.sender);

    const result = await dialog.showOpenDialog(win, {
        title: "Select a Folder",
        properties: ["openDirectory"]
    });

    if (result.canceled) {
        return null;
    }

    return result.filePaths[0];
});


ipcMain.handle("show-notification", () => {
    if (!Notification.isSupported()) {
        return {
            success: false,
            message: "Notifications not supported."
        };
    }

    const notification = new Notification({
        title: "DevDesk",
        body: "Your desktop notification is working!"
    });

    notification.show();

    return {
        success: true,
        message: "Notification requested."
    };
});



ipcMain.handle("add-task", (event, data) => {
    const task = validateTask(data);

    return database.addTask(task);
});


ipcMain.handle("edit-task", (event, data) => {
    if (
        !data ||
        !Number.isSafeInteger(data.id) ||
        data.id <= 0
    ) {
        throw new Error("Invalid task ID");
    }

    const task = validateTask(data);

    return database.editTask({
        ...task,
        id: data.id
    });
});


ipcMain.handle("get-tasks", () => {
    return database.getTasks();
});

ipcMain.handle("update-task", (event, data) => {
    if (
        !data ||
        !Number.isSafeInteger(data.id) ||
        data.id <= 0 ||
        !["PENDING", "COMPLETED"].includes(data.status)
    ) {
        throw new Error("Invalid task data");
    }

    return database.updateTask(
        data.id,
        data.status
    );
});

ipcMain.handle("delete-task", (event, id) => {
    if (!Number.isSafeInteger(id) || id <= 0) {
        throw new Error("Invalid task ID");
    }

    return database.deleteTask(id);
});

app.on("before-quit", () => {
    database.closeDatabase();
});



app.whenReady().then(() => {
    database.initializeDatabase();

    createMenu();
    createWindow();

    app.on("activate", () => {
        if (BrowserWindow.getAllWindows().length === 0) {
            createWindow();
        }
    });
}).catch((error) => {
    console.error("Startup failed:", error);
    app.quit();
});

app.on("window-all-closed", () => {
    if (process.platform !== "darwin") {
        app.quit();
    }
});




function validateTask(data) {
    if (
        !data ||
        typeof data.title !== "string" ||
        !data.title.trim() ||
        data.title.length > 200
    ) {
        throw new Error("Invalid task title");
    }

    const description = data.description ?? "";
    const priority = data.priority ?? "MEDIUM";
    const dueDate = data.due_date || null;

    if (
        typeof description !== "string" ||
        description.length > 2000
    ) {
        throw new Error("Invalid description");
    }

    if (!["LOW", "MEDIUM", "HIGH"].includes(priority)) {
        throw new Error("Invalid priority");
    }

    if (dueDate !== null) {
        if (
            typeof dueDate !== "string" ||
            !/^\d{4}-\d{2}-\d{2}$/.test(dueDate)
        ) {
            throw new Error("Invalid due date");
        }

        const date = new Date(dueDate + "T00:00:00Z");

        if (
            Number.isNaN(date.getTime()) ||
            date.toISOString().slice(0, 10) !== dueDate
        ) {
            throw new Error("Invalid due date");
        }
    }

    return {
        title: data.title.trim(),
        description: description.trim(),
        priority,
        due_date: dueDate
    };
}
