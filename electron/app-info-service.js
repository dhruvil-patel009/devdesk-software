const { app, shell } = require("electron");
const fs = require("node:fs/promises");
const path = require("node:path");
const os = require("node:os");

function getApplicationInfo() {
    return {
        name: app.getName(),
        version: app.getVersion(),
        electron: process.versions.electron,
        node: process.versions.node,
        chrome: process.versions.chrome,
        platform: process.platform,
        architecture: process.arch,
        osVersion: os.release(),
        isPackaged: app.isPackaged
    };
}

function getDatabasePath() {
    return path.join(
        app.getPath("userData"),
        "devdesk.db"
    );
}

async function getStorageInfo() {

    const databasePath = getDatabasePath();

    let databaseSize = 0;
    let databaseExists = false;

    try {
        const stats = await fs.stat(databasePath);

        databaseSize = stats.size;
        databaseExists = true;

    } catch (error) {
        if (error.code !== "ENOENT") {
            throw error;
        }
    }

    return {
        databasePath,
        databaseSize,
        databaseExists,
        userDataPath: app.getPath("userData"),
        databaseType: "SQLite"
    };
}

async function openDatabaseFolder() {

    const folder = path.dirname(
        getDatabasePath()
    );

    const error = await shell.openPath(folder);

    if (error) {
        throw new Error(error);
    }

    return {
        success: true
    };
}

module.exports = {
    getApplicationInfo,
    getStorageInfo,
    openDatabaseFolder
};