const { app, dialog, shell } = require("electron");
const { DatabaseSync, backup } = require("node:sqlite");
const fs = require("node:fs/promises");
const path = require("node:path");

const {
    getDatabase,
    closeDatabase
} = require("./database");

let busy = false;
let restoring = false;

function getBackupFolder() {
    return path.join(
        app.getPath("userData"),
        "backups"
    );
}

function getDatabasePath() {
    return path.join(
        app.getPath("userData"),
        "devdesk.db"
    );
}

function getTimestamp() {
    return new Date()
        .toISOString()
        .replace(/[:.]/g, "-");
}

async function ensureBackupFolder() {
    const folder = getBackupFolder();

    await fs.mkdir(folder, {
        recursive: true
    });

    return folder;
}

async function createBackupFile(prefix = "devdesk") {
    const folder = await ensureBackupFolder();

    const backupPath = path.join(
        folder,
        `${prefix}-${getTimestamp()}.db`
    );

    await backup(
        getDatabase(),
        backupPath
    );

    return backupPath;
}

async function createBackup() {
    if (busy || restoring) {
        throw new Error("Another operation is running");
    }

    busy = true;

    try {
        const backupPath = await createBackupFile();

        const stats = await fs.stat(backupPath);

        return {
            success: true,
            message: "Backup created successfully",
            path: backupPath,
            size: stats.size
        };
    } finally {
        busy = false;
    }
}

async function getBackupInfo() {
    const folder = await ensureBackupFolder();

    const files = await fs.readdir(folder, {
        withFileTypes: true
    });

    const backups = await Promise.all(
        files
            .filter(file =>
                file.isFile() &&
                file.name.endsWith(".db")
            )
            .map(async file => {
                const filePath = path.join(
                    folder,
                    file.name
                );

                const stats = await fs.stat(filePath);

                return {
                    name: file.name,
                    path: filePath,
                    size: stats.size,
                    createdAt: stats.mtime.toISOString()
                };
            })
    );

    backups.sort((a, b) =>
        new Date(b.createdAt) -
        new Date(a.createdAt)
    );

    return {
        success: true,
        folder,
        totalBackups: backups.length,
        lastBackup: backups[0] || null,
        backups
    };
}

async function openBackupFolder() {
    const folder = await ensureBackupFolder();

    const error = await shell.openPath(folder);

    if (error) {
        throw new Error(error);
    }

    return {
        success: true
    };
}

function validateBackup(database) {
    const result = database
        .prepare("PRAGMA integrity_check")
        .all();

    const isValid =
        result.length === 1 &&
        result[0].integrity_check === "ok";

    if (!isValid) {
        throw new Error(
            "Backup database is corrupted"
        );
    }

    const tables = database.prepare(`
        SELECT name
        FROM sqlite_master
        WHERE type = 'table'
    `).all();

    const tableNames = tables.map(
        table => table.name
    );

    const requiredTables = [
        "tasks",
        "notes"
    ];

    for (const table of requiredTables) {
        if (!tableNames.includes(table)) {
            throw new Error(
                `Invalid backup: ${table} table missing`
            );
        }
    }

    // Verify that required table columns exist.
    const current = getDatabase();

    for (const table of requiredTables) {
        const expected = current.prepare(
            `PRAGMA table_info(${table})`
        ).all();

        const actual = database.prepare(
            `PRAGMA table_info(${table})`
        ).all();

        for (const column of expected) {
            if (!actual.some(
                item => item.name === column.name
            )) {
                throw new Error(
                    `Incompatible backup: ${table}.${column.name}`
                );
            }
        }
    }
}

async function restoreBackup() {
    if (busy || restoring) {
        throw new Error("Another operation is running");
    }

    busy = true;

    let source = null;
    let safetyPath = null;
    let databaseClosed = false;

    try {
        const selection = await dialog.showOpenDialog({
            title: "Select DevDesk Backup",
            defaultPath: getBackupFolder(),
            properties: ["openFile"],
            filters: [
                {
                    name: "SQLite Database",
                    extensions: ["db", "sqlite", "sqlite3"]
                }
            ]
        });

        if (selection.canceled) {
            return {
                success: true,
                canceled: true
            };
        }

        const selectedPath = selection.filePaths[0];
        const databasePath = getDatabasePath();

        const selectedRealPath =
            await fs.realpath(selectedPath);

        const liveRealPath =
            await fs.realpath(databasePath);

        if (
            selectedRealPath.toLowerCase() ===
            liveRealPath.toLowerCase()
        ) {
            throw new Error(
                "Cannot restore the active database"
            );
        }

        source = new DatabaseSync(selectedPath, {
            readOnly: true
        });

        validateBackup(source);

        const confirmation = await dialog.showMessageBox({
            type: "warning",
            title: "Restore Database",
            message: "Restore this database backup?",
            detail:
                "Current tasks and notes will be replaced. " +
                "A safety backup will be created first.",
            buttons: ["Cancel", "Restore"],
            defaultId: 0,
            cancelId: 0
        });

        if (confirmation.response !== 1) {
            return {
                success: true,
                canceled: true
            };
        }

        restoring = true;

        // Protect current data before restoring.
        safetyPath = await createBackupFile(
            "before-restore"
        );

        closeDatabase();
        databaseClosed = true;

        // Restore using SQLite's backup API.
        await backup(source, databasePath);

        source.close();
        source = null;

        app.relaunch();
        app.exit(0);

    } catch (error) {
        if (databaseClosed) {
            // Attempt recovery from the safety backup.
            try {
                const recovery = new DatabaseSync(
                    safetyPath,
                    { readOnly: true }
                );

                try {
                    await backup(
                        recovery,
                        getDatabasePath()
                    );
                } finally {
                    recovery.close();
                }

                dialog.showErrorBox(
                    "Restore Failed",
                    "Previous database recovered. " +
                    "DevDesk will restart."
                );

                app.relaunch();
                app.exit(0);

            } catch (recoveryError) {
                dialog.showErrorBox(
                    "Recovery Required",
                    `Safety backup: ${safetyPath}\n` +
                    recoveryError.message
                );

                app.exit(1);
            }
        }

        throw error;

    } finally {
        if (source) {
            source.close();
        }

        busy = false;
        restoring = false;
    }
}

function isRestoring() {
    return restoring;
}

module.exports = {
    createBackup,
    getBackupInfo,
    openBackupFolder,
    restoreBackup,
    isRestoring
};
