const { app } = require("electron");
const fs = require("node:fs");
const path = require("node:path");

const MAX_LOG_SIZE = 2 * 1024 * 1024;
const MAX_LOG_FILES = 5;

const LEVELS = {
    DEBUG: 10,
    INFO: 20,
    WARN: 30,
    ERROR: 40,
    FATAL: 50
};

let logDirectory = null;
let logFile = null;

function initializeLogger() {

    logDirectory = path.join(
        app.getPath("userData"),
        "logs"
    );

    fs.mkdirSync(logDirectory, {
        recursive: true
    });

    logFile = path.join(
        logDirectory,
        "devdesk.log"
    );

    if (!fs.existsSync(logFile)) {
        fs.writeFileSync(logFile, "");
    }

    return logDirectory;
}

function rotateLogs() {

    if (!fs.existsSync(logFile)) return;

    const stats = fs.statSync(logFile);

    if (stats.size < MAX_LOG_SIZE) {
        return;
    }

    const oldest = path.join(
        logDirectory,
        `devdesk.${MAX_LOG_FILES - 1}.log`
    );

    if (fs.existsSync(oldest)) {
        fs.unlinkSync(oldest);
    }

    for (
        let i = MAX_LOG_FILES - 2;
        i >= 1;
        i--
    ) {

        const source = path.join(
            logDirectory,
            `devdesk.${i}.log`
        );

        const destination = path.join(
            logDirectory,
            `devdesk.${i + 1}.log`
        );

        if (fs.existsSync(source)) {
            fs.renameSync(source, destination);
        }
    }

    fs.renameSync(
        logFile,
        path.join(
            logDirectory,
            "devdesk.1.log"
        )
    );

    fs.writeFileSync(logFile, "");
}

function sanitizeMessage(message) {

    return String(message ?? "")
        .replace(/[\r\n]/g, " ")
        .slice(0, 2000);
}

function writeLog(
    level,
    message,
    module = "APP"
) {

    try {

        if (!Object.hasOwn(LEVELS, level)) {
            return;
        }

        if (
            app.isPackaged &&
            level === "DEBUG"
        ) {
            return;
        }

        if (!logFile) {
            initializeLogger();
        }

        rotateLogs();

        const entry = {
            timestamp: new Date().toISOString(),
            level,
            module: sanitizeMessage(module),
            message: sanitizeMessage(message)
        };

        fs.appendFileSync(
            logFile,
            JSON.stringify(entry) + "\n",
            "utf8"
        );

        if (!app.isPackaged) {

            const output =
                `[${level}] [${entry.module}] ${entry.message}`;

            if (
                level === "ERROR" ||
                level === "FATAL"
            ) {
                console.error(output);
            } else if (level === "WARN") {
                console.warn(output);
            } else {
                console.log(output);
            }
        }

    } catch {

        // Logging failure must not trigger
        // another logging operation.

        console.error(
            "DevDesk could not write application log"
        );
    }
}

function getLogDirectory() {

    if (!logDirectory) {
        initializeLogger();
    }

    return logDirectory;
}

function getLogFile() {

    if (!logFile) {
        initializeLogger();
    }

    return logFile;
}

const logger = {

    debug(message, module) {
        writeLog("DEBUG", message, module);
    },

    info(message, module) {
        writeLog("INFO", message, module);
    },

    warn(message, module) {
        writeLog("WARN", message, module);
    },

    error(message, module) {
        writeLog("ERROR", message, module);
    },

    fatal(message, module) {
        writeLog("FATAL", message, module);
    }

};

module.exports = {
    initializeLogger,
    logger,
    getLogDirectory,
    getLogFile
};
