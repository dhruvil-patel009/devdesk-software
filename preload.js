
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

});
