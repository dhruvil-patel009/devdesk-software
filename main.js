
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


app.whenReady().then(() => {
    createMenu();
    createWindow();

    app.on("activate", () => {
        if (BrowserWindow.getAllWindows().length === 0) {
            createWindow();
        }
    });
});

app.on("window-all-closed", () => {
    if (process.platform !== "darwin") {
        app.quit();
    }
});
