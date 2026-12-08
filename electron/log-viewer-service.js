const { dialog, shell } = require("electron");
const fs = require("node:fs");
const path = require("node:path");

const {
    logger,
    getLogDirectory,
    getLogFile
} = require("./logger-service");

const MAX_VIEW_RECORDS = 2000;

const LOG_LEVELS = [
    "DEBUG",
    "INFO",
    "WARN",
    "ERROR",
    "FATAL"
];

function getLogFiles() {

    const directory = getLogDirectory();

    return [
        "devdesk.4.log",
        "devdesk.3.log",
        "devdesk.2.log",
        "devdesk.1.log",
        "devdesk.log"
    ]
        .map(name => path.join(directory, name))
        .filter(file => fs.existsSync(file));
}

function readLogs() {

    const records = [];

    for (const file of getLogFiles()) {

        const content = fs.readFileSync(
            file,
            "utf8"
        );

        const lines = content.split(/\r?\n/);

        for (const line of lines) {

            if (!line.trim()) continue;

            try {

                const record = JSON.parse(line);

                if (
                    record &&
                    LOG_LEVELS.includes(record.level) &&
                    typeof record.message === "string"
                ) {
                    records.push(record);
                }

            } catch {
                // Ignore malformed log entries
            }
        }
    }

    return records;
}

function getLogs() {

    const records = readLogs();

    const stats = {
        total: records.length,
        debug: 0,
        info: 0,
        warn: 0,
        error: 0,
        fatal: 0
    };

    for (const record of records) {

        const level =
            record.level.toLowerCase();

        stats[level] += 1;
    }

    return {
        success: true,
        stats,
        logs: records
            .slice(-MAX_VIEW_RECORDS)
            .reverse()
    };
}

async function exportLogs() {

    const date = new Date()
        .toISOString()
        .slice(0, 10);

    const result = await dialog.showSaveDialog({

        title: "Export DevDesk Logs",

        defaultPath:
            `devdesk-logs-${date}.jsonl`,

        filters: [
            {
                name: "Log Files",
                extensions: ["jsonl"]
            }
        ]
    });

    if (result.canceled || !result.filePath) {
        return {
            success: false,
            canceled: true
        };
    }

    const records = readLogs();

    const content = records
        .map(record => JSON.stringify(record))
        .join("\n");

    fs.writeFileSync(
        result.filePath,
        content,
        {
            encoding: "utf8",
            flag: "wx"
        }
    );

    logger.info(
        "Application logs exported",
        "LOGGER"
    );

    return {
        success: true,
        message: "Logs exported successfully"
    };
}

async function clearLogs() {

    const confirmation =
        await dialog.showMessageBox({

            type: "warning",

            title: "Clear Application Logs",

            message:
                "Are you sure you want to clear all application logs?",

            detail:
                "This action cannot be undone. Tasks and notes will not be affected.",

            buttons: [
                "Cancel",
                "Clear Logs"
            ],

            defaultId: 0,
            cancelId: 0
        });

    if (confirmation.response !== 1) {

        return {
            success: false,
            canceled: true
        };
    }

    const activeFile = getLogFile();

    for (const file of getLogFiles()) {

        if (file === activeFile) {

            fs.writeFileSync(file, "");

        } else {

            fs.unlinkSync(file);

        }
    }

    logger.info(
        "Application logs cleared by user",
        "LOGGER"
    );

    return {
        success: true,
        message: "Logs cleared successfully"
    };
}

async function openLogsFolder() {

    const error = await shell.openPath(
        getLogDirectory()
    );

    if (error) {
        throw new Error(
            "Unable to open logs folder"
        );
    }

    return {
        success: true
    };
}

module.exports = {
    getLogs,
    exportLogs,
    clearLogs,
    openLogsFolder
};
