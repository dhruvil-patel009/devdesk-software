
const { app } = require("electron");

function setLaunchOnStartup(enabled) {

    if (process.platform !== "win32") {
        return {
            supported: false,
            enabled: false
        };
    }

    if (!app.isPackaged) {
        return {
            supported: true,
            enabled: false,
            development: true
        };
    }

    app.setLoginItemSettings({
        openAtLogin: Boolean(enabled),
        path: process.execPath
    });

    return {
        supported: true,
        enabled: getStartupStatus()
    };
}

function getStartupStatus() {

    if (
        process.platform !== "win32" ||
        !app.isPackaged
    ) {
        return false;
    }

    const settings = app.getLoginItemSettings({
        path: process.execPath
    });

    return settings.openAtLogin;
}

module.exports = {
    setLaunchOnStartup,
    getStartupStatus
};