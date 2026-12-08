
const { app } = require("electron");
const { autoUpdater } = require("electron-updater");

const { logger } = require("./logger-service");

let initialized = false;
let getMainWindow = null;

let state = {
    status: "idle",
    currentVersion: app.getVersion(),
    latestVersion: null,
    progress: 0,
    message: "Ready to check for updates"
};

function updateState(changes) {

    state = {
        ...state,
        ...changes
    };

    const window = getMainWindow?.();

    if (
        window &&
        !window.isDestroyed() &&
        !window.webContents.isDestroyed()
    ) {

        window.webContents.send(
            "update:status",
            state
        );
    }
}

function initializeUpdater(windowProvider) {

    if (initialized) return;

    initialized = true;
    getMainWindow = windowProvider;

    // User controls downloading and installation.
    autoUpdater.autoDownload = false;
    autoUpdater.autoInstallOnAppQuit = false;

    autoUpdater.allowPrerelease = false;
    autoUpdater.allowDowngrade = false;

    autoUpdater.on(
        "checking-for-update",
        () => {

            updateState({
                status: "checking",
                progress: 0,
                message: "Checking for updates..."
            });

            logger.info(
                "Checking for application updates",
                "UPDATER"
            );
        }
    );

    autoUpdater.on(
        "update-available",
        info => {

            updateState({
                status: "available",
                latestVersion: info.version,
                message: "New update available"
            });

            logger.info(
                "New application update available",
                "UPDATER"
            );
        }
    );

    autoUpdater.on(
        "update-not-available",
        info => {

            updateState({
                status: "up-to-date",
                latestVersion: info.version,
                message: "DevDesk is up to date"
            });
        }
    );

    autoUpdater.on(
        "download-progress",
        progress => {

            updateState({
                status: "downloading",

                progress: Math.max(
                    0,
                    Math.min(
                        100,
                        progress.percent || 0
                    )
                ),

                message: "Downloading update..."
            });
        }
    );

    autoUpdater.on(
        "update-downloaded",
        info => {

            updateState({
                status: "downloaded",
                latestVersion: info.version,
                progress: 100,
                message: "Update ready to install"
            });

            logger.info(
                "Application update downloaded",
                "UPDATER"
            );
        }
    );

        autoUpdater.on("error", err => {

            updateState({
                status: "error",
                message: "Unable to complete software update"
            });

            logger.error(
                `Application update failed: ${err?.message || "Unknown error"}`,
                "UPDATER"
            );
        });
    }

function getUpdateStatus() {

            return {
                success: true,
                ...state
            };
        }

async function checkForUpdates() {

            if (!app.isPackaged) {

                return {
                    success: false,
                    message:
                        "Updates are available only in the installed application"
                };
            }

            if (
                ["checking", "downloading", "downloaded", "installing"]
                    .includes(state.status)
            ) {
                return getUpdateStatus();
            }

            updateState({
                status: "checking",
                progress: 0,
                latestVersion: null,
                message: "Checking for updates..."
            });

            try {

                await autoUpdater.checkForUpdates();

                return getUpdateStatus();

            } catch (err) {

                logger.error(
                    `Update check error: ${err?.message || "Unknown error"}`,
                    "UPDATER"
                );

                updateState({
                    status: "error",
                    message: "Unable to check for updates"
                });

                return {
                    success: false,
                    message: state.message
                };
            }
        }

async function downloadUpdate() {

            if (
                !app.isPackaged ||
                state.status !== "available"
            ) {

                return {
                    success: false,
                    message: "No update available for download"
                };
            }

            updateState({
                status: "downloading",
                progress: 0,
                message: "Starting update download..."
            });

            try {

                await autoUpdater.downloadUpdate();

                return getUpdateStatus();

            } catch {

                updateState({
                    status: "error",
                    message: "Update download failed"
                });

                return {
                    success: false,
                    message: state.message
                };
            }
        }

function installUpdate() {

            if (
                !app.isPackaged ||
                state.status !== "downloaded"
            ) {

                return {
                    success: false,
                    message: "No downloaded update available"
                };
            }

            updateState({
                status: "installing",
                message: "Installing update..."
            });

            logger.info(
                "Application update installation requested",
                "UPDATER"
            );

            setImmediate(() => {

                try {

                    autoUpdater.quitAndInstall(
                        false,
                        true
                    );

                } catch {

                    updateState({
                        status: "error",
                        message: "Unable to install update"
                    });
                }
            });

            return {
                success: true
            };
        }

module.exports = {
            initializeUpdater,
            getUpdateStatus,
            checkForUpdates,
            downloadUpdate,
            installUpdate
        };
