
const { BrowserWindow } = require("electron");
const path = require("node:path");

let splashWindow = null;

function createSplashWindow() {

    if (
        splashWindow &&
        !splashWindow.isDestroyed()
    ) {
        return splashWindow;
    }

    splashWindow = new BrowserWindow({

        width: 480,
        height: 340,

        frame: false,
        resizable: false,
        movable: false,
        minimizable: false,
        maximizable: false,

        center: true,
        show: false,
        skipTaskbar: true,

        backgroundColor: "#0F172A",

        webPreferences: {
            contextIsolation: true,
            nodeIntegration: false,
            sandbox: true,
            webSecurity: true,
            devTools: false
        }
    });

    const window = splashWindow;

    window.webContents.setWindowOpenHandler(
        () => ({ action: "deny" })
    );

    window.webContents.on(
        "will-navigate",
        event => event.preventDefault()
    );

    window.once("ready-to-show", () => {

        if (!window.isDestroyed()) {
            window.show();
        }

    });

    window.on("closed", () => {
        splashWindow = null;
    });

    window.loadFile(
        path.join(
            __dirname,
            "../assets/splash/splash.html"
        )
    ).catch(() => {

        if (!window.isDestroyed()) {
            window.destroy();
        }

    });

    return window;
}

function closeSplashWindow() {

    if (
        splashWindow &&
        !splashWindow.isDestroyed()
    ) {
        splashWindow.destroy();
    }

    splashWindow = null;
}

module.exports = {
    createSplashWindow,
    closeSplashWindow
};