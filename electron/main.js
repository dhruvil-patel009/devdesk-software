const fileService = require("./file-service");
const database = require("./database");
const backupService = require("./backup-service");
const {
    exportData,
    importData,
    commitImport
} = require("./import-export-service");
const {
    sendNotification
} = require("./notification-service");
const {
    startReminderService,
    stopReminderService
} = require("./reminder-service");

const {
    setLaunchOnStartup,
    getStartupStatus
} = require("./startup-service");

const {
    createTray,
    destroyTray
} = require("./tray-service");

const {
    getApplicationInfo,
    getStorageInfo,
    openDatabaseFolder
} = require("./app-info-service");
const {
    validateIPCSender,
    secureWindow,
    configureCSP,
    configurePermissions
} = require("./security-service");
const {
    initializeLogger,
    logger
} = require("./logger-service");
const {
    handleError,
    registerGlobalErrorHandlers
} = require("./error-service");
const {
    getLogs,
    exportLogs,
    clearLogs,
    openLogsFolder
} = require("./log-viewer-service");
const {
    createSplashWindow,
    closeSplashWindow
} = require("./splash-service");
const {
    initializeUpdater,
    getUpdateStatus,
    checkForUpdates,
    downloadUpdate,
    installUpdate
} = require("./updater-service");

console.log("Node Version:", process.versions.node);
const settingsService = require("./settings-service");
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
    Notification,
    session
} = require("electron");

const path = require("node:path");
const os = require("node:os");

let mainWindow = null;
let isQuitting = false;

let currentSettings = {
    launchOnStartup: false,
    minimizeToTray: false
};

function createWindow() {
    mainWindow = new BrowserWindow({
        width: 1100,
        height: 700,
        minWidth: 800,
        minHeight: 500,
        title: "DevDesk",
        frame: false,
        icon: path.join(
            __dirname,
            "../assets/icons/icon.png"
        ),
        show: false,
        backgroundColor: "#0F172A",
        webPreferences: {
            preload: path.join(__dirname, "preload.js"),
            contextIsolation: true,
            nodeIntegration: false,
            sandbox: true,
            webSecurity: true,
            allowRunningInsecureContent: false,
            webviewTag: false,
            devTools: !app.isPackaged
        }
    });

    secureWindow(mainWindow);

    logger.info(
        "Main window created",
        "WINDOW"
    );

    mainWindow.webContents.on(
        "render-process-gone",
        (event, details) => {
            if (details.reason !== "clean-exit") {
                logger.error(
                    `Renderer process terminated: ${details.reason}`,
                    "WINDOW"
                );
            }
        }
    );

    mainWindow.on("close", (event) => {
        if (
            !isQuitting &&
            currentSettings.minimizeToTray
        ) {
            event.preventDefault();

            mainWindow.hide();
        }
    });

    mainWindow.once("ready-to-show", () => {
        closeSplashWindow();

        mainWindow.show();

        logger.info(
            "DevDesk workspace ready",
            "WINDOW"
        );
    });

    mainWindow.webContents.on(
        "did-fail-load",
        (
            event,
            errorCode,
            errorDescription,
            validatedURL,
            isMainFrame
        ) => {
            if (!isMainFrame || errorCode === -3) {
                return;
            }

            closeSplashWindow();

            logger.error(
                "Main window failed to load",
                "WINDOW"
            );

            if (!mainWindow.isDestroyed()) {
                mainWindow.show();
            }
        }
    );

    const isProduction =
        app.isPackaged ||
        process.argv.includes("--production");

    if (isProduction) {

        mainWindow.loadFile(
            path.join(__dirname, "../dist/index.html")
        );

    } else {

        mainWindow.loadURL(
            "http://127.0.0.1:5173"
        );

    }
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

function applyNativeSettings(settings) {

    currentSettings = settings;

    setLaunchOnStartup(
        settings.launchOnStartup
    );

    if (settings.minimizeToTray) {

        createTray(mainWindow, () => {
            isQuitting = true;
            app.quit();
        });

    } else {

        destroyTray();

        if (mainWindow && !mainWindow.isDestroyed()) {
            mainWindow.show();
        }
    }
}

function secureHandle(channel, handler) {
    ipcMain.handle(
        channel,
        async (event, ...args) => {
            try {
                validateIPCSender(
                    event,
                    mainWindow
                );

                logger.debug(
                    `IPC request: ${channel}`,
                    "IPC"
                );

                const result = await handler(
                    event,
                    ...args
                );

                if (
                    result?.success === false &&
                    !result?.canceled
                ) {
                    logger.warn(
                        `Operation rejected: ${channel}`,
                        "IPC"
                    );
                }

                return result;
            } catch (error) {
                logger.error(
                    `IPC operation failed: ${channel}`,
                    "IPC"
                );

                throw new Error(
                    "Operation failed. Please check your input."
                );
            }
        }
    );
}

// System Information IPC
secureHandle("get-system-info", () => {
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

secureHandle("select-file", async (event) => {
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

secureHandle("select-folder", async (event) => {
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


secureHandle(
    "show-notification",
    async () => {

        const settings =
            await settingsService.getSettings();

        return sendNotification(
            "DevDesk",
            "Desktop notification is working!",
            settings.notifications
        );
    }
);



function ensureDatabaseAvailable() {
    if (backupService.isRestoring()) {
        throw new Error(
            "Database restore is in progress"
        );
    }
}

secureHandle("add-task", (event, data) => {
    ensureDatabaseAvailable();
    const task = validateTask(data);

    return database.addTask(task);
});


secureHandle("edit-task", (event, data) => {
    ensureDatabaseAvailable();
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


secureHandle("get-tasks", () => {
    ensureDatabaseAvailable();
    return database.getTasks();
});

secureHandle("update-task", (event, data) => {
    ensureDatabaseAvailable();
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

secureHandle("delete-task", (event, id) => {
    ensureDatabaseAvailable();
    if (!Number.isSafeInteger(id) || id <= 0) {
        throw new Error("Invalid task ID");
    }

    return database.deleteTask(id);
});


secureHandle("fm:select-folder", async () => {
    const result = await dialog.showOpenDialog({
        properties: ["openDirectory"]
    });

    if (result.canceled) return null;

    return fileService.setRoot(result.filePaths[0]);
});

secureHandle("fm:read-folder", (event, folder) => {
    return fileService.readFolder(folder);
});

secureHandle("fm:create-folder", (event, data) => {
    return fileService.createFolder(
        data.folder,
        data.name
    );
});

secureHandle("fm:rename", (event, data) => {
    return fileService.renameItem(
        data.oldPath,
        data.newName
    );
});

secureHandle("fm:copy", (event, data) => {
    return fileService.copyFile(
        data.filePath,
        data.folder,
        data.newName
    );
});

secureHandle("fm:open", (event, filePath) => {
    return fileService.openFile(filePath);
});

secureHandle("fm:delete", (event, filePath) => {
    return fileService.deleteItem(filePath);
});


secureHandle("settings:get", async () => {
    return await settingsService.getSettings();
});

secureHandle("settings:update", async (event, data) => {
    const settings = await settingsService.updateSettings(data);
    applyNativeSettings(settings);
    return settings;
});

secureHandle("settings:reset", async () => {
    const settings = await settingsService.resetSettings();
    applyNativeSettings(settings);
    return settings;
});

secureHandle("settings:get-path", () => {
    return settingsService.getSettingsPath();
});

secureHandle(
    "app:get-info",
    () => getApplicationInfo()
);

secureHandle(
    "app:get-storage",
    () => getStorageInfo()
);

secureHandle(
    "app:open-database-folder",
    () => openDatabaseFolder()
);

secureHandle("backup:create", () => {
    return backupService.createBackup();
});

secureHandle("backup:get-info", () => {
    return backupService.getBackupInfo();
});

secureHandle("backup:open-folder", () => {
    return backupService.openBackupFolder();
});

secureHandle("backup:restore", () => {
    return backupService.restoreBackup();
});

secureHandle("export:tasks", async (event, format) => {
    ensureDatabaseAvailable();
    const tasks = await database.getTasks();

    return exportData(tasks, "tasks", format);
});

secureHandle("export:notes", async (event, format) => {
    ensureDatabaseAvailable();
    const notes = await database.getNotes();

    return exportData(notes, "notes", format);
});

secureHandle("export:all", async () => {
    ensureDatabaseAvailable();
    const tasks = await database.getTasks();
    const notes = await database.getNotes();

    return exportData({
        tasks,
        notes
    }, "all", "json");
});

secureHandle("import:preview-tasks", async () => {
    return importData("tasks");
});

secureHandle("import:preview-notes", async () => {
    return importData("notes");
});

secureHandle(
    "import:tasks",
    async (event, records) => {
        ensureDatabaseAvailable();
        return commitImport("tasks", records);
    }
);

secureHandle(
    "import:notes",
    async (event, records) => {
        ensureDatabaseAvailable();
        return commitImport("notes", records);
    }
);

secureHandle("logs:get", () => {
    return getLogs();
});

secureHandle("logs:export", () => {
    return exportLogs();
});

secureHandle("logs:clear", () => {
    return clearLogs();
});

secureHandle("logs:open-folder", () => {
    return openLogsFolder();
});

let lastRendererError = 0;

secureHandle("logs:renderer-error", () => {
    const now = Date.now();

    if (now - lastRendererError >= 5000) {
        lastRendererError = now;

        logger.error(
            "React rendering error detected",
            "RENDERER"
        );
    }

    return {
        success: true
    };
});

secureHandle("window:minimize", () => {
    mainWindow.minimize();

    return { success: true };
});

secureHandle("window:toggle-maximize", () => {
    if (mainWindow.isMaximized()) {
        mainWindow.unmaximize();
    } else {
        mainWindow.maximize();
    }

    return {
        success: true,
        maximized: mainWindow.isMaximized()
    };
});

secureHandle("window:close", () => {
    mainWindow.close();

    return { success: true };
});

secureHandle("update:get-status", () => {
    return getUpdateStatus();
});

secureHandle("update:check", () => {
    return checkForUpdates();
});

secureHandle("update:download", () => {
    return downloadUpdate();
});

secureHandle("update:install", () => {
    const result = installUpdate();

    if (result.success) {
        isQuitting = true;
    }

    return result;
});



function validateNote(data) {
    if (
        !data ||
        typeof data.title !== "string" ||
        !data.title.trim() ||
        data.title.length > 200
    ) {
        throw new Error("Invalid note title");
    }

    const content = data.content ?? "";
    const category = data.category ?? "Personal";

    if (
        typeof content !== "string" ||
        content.length > 50000
    ) {
        throw new Error("Invalid note content");
    }

    const categories = [
        "General",
        "Personal",
        "Work",
        "Coding",
        "Ideas",
        "Learning"
    ];

    if (!categories.includes(category)) {
        throw new Error("Invalid category");
    }

    return {
        title: data.title.trim(),
        content,
        category
    };
}

function validateNoteId(id) {
    if (!Number.isSafeInteger(id) || id <= 0) {
        throw new Error("Invalid note ID");
    }
}

secureHandle("add-note", (event, data) => {
    ensureDatabaseAvailable();
    return database.addNote(validateNote(data));
});

secureHandle("get-notes", () => {
    ensureDatabaseAvailable();
    return database.getNotes();
});

secureHandle("edit-note", (event, data) => {
    ensureDatabaseAvailable();
    const note = validateNote(data);
    validateNoteId(data.id);

    return database.editNote({
        ...note,
        id: data.id
    });
});

secureHandle("pin-note", (event, data) => {
    ensureDatabaseAvailable();
    if (!data) {
        throw new Error("Invalid pin request");
    }

    validateNoteId(data.id);

    if (typeof data.pinned !== "boolean") {
        throw new Error("Invalid pin status");
    }

    return database.pinNote(
        data.id,
        data.pinned
    );
});

secureHandle("delete-note", (event, id) => {
    ensureDatabaseAvailable();
    validateNoteId(id);
    return database.deleteNote(id);
});


app.on("before-quit", () => {
    logger.info(
        "Application shutting down",
        "APP"
    );

    isQuitting = true;
    stopReminderService();
    destroyTray();
    database.closeDatabase();
});



const gotTheLock =
    app.requestSingleInstanceLock();

if (!gotTheLock) {

    app.quit();

} else {

    app.on("second-instance", () => {

        if (
            mainWindow &&
            !mainWindow.isDestroyed()
        ) {

            if (mainWindow.isMinimized()) {
                mainWindow.restore();
            }

            mainWindow.show();
            mainWindow.focus();
        }
    });

    if (process.platform === "win32") {
        app.setAppUserModelId("com.devdesk.app");
    }

    app.whenReady().then(async () => {
        initializeLogger();
        registerGlobalErrorHandlers();

        logger.info(
            "DevDesk application started",
            "APP"
        );

        logger.info(
            `Application version: ${app.getVersion()}`,
            "APP"
        );

        configureCSP(session.defaultSession);
        configurePermissions(session.defaultSession);

        createSplashWindow();

        database.initializeDatabase();

        logger.info(
            "Database initialized successfully",
            "DATABASE"
        );

        createMenu();
        createWindow();

        initializeUpdater(() => mainWindow);

        if (app.isPackaged) {
            setTimeout(() => {
                checkForUpdates().catch(() => {
                    logger.warn(
                        "Startup update check failed",
                        "UPDATER"
                    );
                });
            }, 10000);
        }

        const savedSettings =
            await settingsService.getSettings();

        applyNativeSettings(savedSettings);

        startReminderService({
            getTasks: () => database.getTasks(),
            getSettings: () => settingsService.getSettings()
        });

        app.on("activate", () => {
            if (BrowserWindow.getAllWindows().length === 0) {
                createWindow();
            }
        });
    }).catch((error) => {
        closeSplashWindow();
        console.error("Startup failed:", error);
        app.quit();
    });
}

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
