async function invoke(method, ...args) {

    const api = window.desktopAPI;

    if (
        !api ||
        typeof api[method] !== "function"
    ) {
        throw new Error(
            `${method} is not available`
        );
    }

    const result = await api[method](...args);

    if (result?.canceled) {
        return result;
    }

    if (result?.success === false) {

        throw new Error(
            result.message ||
            "Log operation failed"
        );
    }

    return result;
}

const logService = {

    getLogs() {
        return invoke("getLogs");
    },

    exportLogs() {
        return invoke("exportLogs");
    },

    clearLogs() {
        return invoke("clearLogs");
    },

    openLogsFolder() {
        return invoke("openLogsFolder");
    }

};

export default logService;
