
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
        ipcRenderer.invoke("delete-task", id)
});
