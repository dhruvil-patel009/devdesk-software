
const {
    contextBridge,
    ipcRenderer
} = require("electron");

contextBridge.exposeInMainWorld("desktopAPI", {
    platform: process.platform,

    getSystemInfo: () =>
        ipcRenderer.invoke("get-system-info"),

    selectFile: () =>
        ipcRenderer.invoke("select-file"),

    selectFolder: () =>
        ipcRenderer.invoke("select-folder"),

    showNotification: () =>
        ipcRenderer.invoke("show-notification"),

    addTask: (data) =>
        ipcRenderer.invoke("add-task", data),

    getTasks: () =>
        ipcRenderer.invoke("get-tasks"),

    editTask: (data) =>
        ipcRenderer.invoke("edit-task", data),

    updateTask: (data) =>
        ipcRenderer.invoke("update-task", data),

    deleteTask: (id) =>
        ipcRenderer.invoke("delete-task", id),

    addNote: (data) =>
        ipcRenderer.invoke("add-note", data),

    getNotes: () =>
        ipcRenderer.invoke("get-notes"),

    editNote: (data) =>
        ipcRenderer.invoke("edit-note", data),

    pinNote: (data) =>
        ipcRenderer.invoke("pin-note", data),

    deleteNote: (id) =>
        ipcRenderer.invoke("delete-note", id),

    toggleNotePin: (id) =>
        ipcRenderer.invoke("toggle-note-pin", id),


    selectFileManagerFolder: () =>
        ipcRenderer.invoke("fm:select-folder"),

    readFileManagerFolder: (folder) =>
        ipcRenderer.invoke("fm:read-folder", folder),

    createFileManagerFolder: (data) =>
        ipcRenderer.invoke("fm:create-folder", data),

    renameFileManagerItem: (data) =>
        ipcRenderer.invoke("fm:rename", data),

    copyFileManagerItem: (data) =>
        ipcRenderer.invoke("fm:copy", data),

    openFileManagerItem: (filePath) =>
        ipcRenderer.invoke("fm:open", filePath),

    deleteFileManagerItem: (filePath) =>
        ipcRenderer.invoke("fm:delete", filePath),


    getSettings: () =>
        ipcRenderer.invoke("settings:get"),

    updateSettings: (data) =>
        ipcRenderer.invoke("settings:update", data),

    resetSettings: () =>
        ipcRenderer.invoke("settings:reset"),

    getSettingsPath: () =>
        ipcRenderer.invoke("settings:get-path"),

    getAppInfo: () =>
        ipcRenderer.invoke("app:get-info"),

    getApplicationInfo: () =>
        ipcRenderer.invoke("app:get-info"),

    getStorageInfo: () =>
        ipcRenderer.invoke("app:get-storage"),

    openDatabaseFolder: () =>
        ipcRenderer.invoke(
            "app:open-database-folder"
        ),

    createBackup: () =>
        ipcRenderer.invoke("backup:create"),

    getBackupInfo: () =>
        ipcRenderer.invoke("backup:get-info"),

    openBackupFolder: () =>
        ipcRenderer.invoke("backup:open-folder"),

    restoreBackup: () =>
        ipcRenderer.invoke("backup:restore"),

    exportTasks: (format) =>
        ipcRenderer.invoke("export:tasks", format),

    exportNotes: (format) =>
        ipcRenderer.invoke("export:notes", format),

    exportAllData: () =>
        ipcRenderer.invoke("export:all"),

    previewImportTasks: () =>
        ipcRenderer.invoke("import:preview-tasks"),

    previewImportNotes: () =>
        ipcRenderer.invoke("import:preview-notes"),

    importTasks: (records) =>
        ipcRenderer.invoke(
            "import:tasks",
            records
        ),

    importNotes: (records) =>
        ipcRenderer.invoke(
            "import:notes",
            records
        ),

    getLogs: () =>
        ipcRenderer.invoke("logs:get"),

    exportLogs: () =>
        ipcRenderer.invoke("logs:export"),

    clearLogs: () =>
        ipcRenderer.invoke("logs:clear"),

    openLogsFolder: () =>
        ipcRenderer.invoke("logs:open-folder"),

    reportRendererError: () =>
        ipcRenderer.invoke(
            "logs:renderer-error"
        ),

    minimizeWindow: () =>
        ipcRenderer.invoke("window:minimize"),

    toggleMaximizeWindow: () =>
        ipcRenderer.invoke("window:toggle-maximize"),

    closeWindow: () =>
        ipcRenderer.invoke("window:close"),

    getUpdateStatus: () =>
        ipcRenderer.invoke("update:get-status"),

    checkForUpdates: () =>
        ipcRenderer.invoke("update:check"),

    downloadUpdate: () =>
        ipcRenderer.invoke("update:download"),

    installUpdate: () =>
        ipcRenderer.invoke("update:install"),

    onUpdateStatus: (callback) => {
        if (typeof callback !== "function") {
            throw new Error("Invalid callback");
        }

        const listener = (event, data) => {
            callback(data);
        };

        ipcRenderer.on(
            "update:status",
            listener
        );

        return () => {
            ipcRenderer.removeListener(
                "update:status",
                listener
            );
        };
    },

});
