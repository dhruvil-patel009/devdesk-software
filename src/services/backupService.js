async function invoke(method, ...args) {
    const api = window.desktopAPI;

    if (!api) {
        throw new Error(
            "Electron Bridge not connected"
        );
    }

    if (typeof api[method] !== "function") {
        throw new Error(
            `${method} is not available`
        );
    }

    const result = await api[method](...args);

    if (result?.success === false) {
        throw new Error(
            result.message ||
            result.error ||
            "Backup operation failed"
        );
    }

    return result;
}

export const backupService = {
    createBackup() {
        return invoke("createBackup");
    },

    getBackupInfo() {
        return invoke("getBackupInfo");
    },

    openBackupFolder() {
        return invoke("openBackupFolder");
    },

    restoreBackup() {
        return invoke("restoreBackup");
    }
};

export default backupService;
