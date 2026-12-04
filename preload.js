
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
        ipcRenderer.invoke("show-notification")
});
