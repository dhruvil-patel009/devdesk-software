
const {
    Tray,
    Menu,
    nativeImage
} = require("electron");

const path = require("path");

let tray = null;

function createTray(mainWindow, onQuit) {

    if (tray) {
        return tray;
    }

    const iconPath = path.join(
        __dirname,
        "../assets/icons/tray.png"
    );

    const image =
        nativeImage.createFromPath(iconPath);

    if (image.isEmpty()) {
        throw new Error("Tray icon not found");
    }

    tray = new Tray(image.resize({
        width: 16,
        height: 16
    }));

    tray.setToolTip(
        "DevDesk - Developer Productivity Workspace"
    );

    const contextMenu = Menu.buildFromTemplate([
        {
            label: "Open DevDesk",
            click: () => {
                if (mainWindow.isMinimized()) {
                    mainWindow.restore();
                }

                mainWindow.show();
                mainWindow.focus();
            }
        },
        {
            label: "Hide DevDesk",
            click: () => {
                mainWindow.hide();
            }
        },
        {
            type: "separator"
        },
        {
            label: "Exit DevDesk",
            click: onQuit
        }
    ]);

    tray.setContextMenu(contextMenu);

    tray.on("double-click", () => {

        if (mainWindow.isMinimized()) {
            mainWindow.restore();
        }

        mainWindow.show();
        mainWindow.focus();
    });

    return tray;
}

function destroyTray() {

    if (tray) {
        tray.destroy();
        tray = null;
    }
}

module.exports = {
    createTray,
    destroyTray
};