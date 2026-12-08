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

    if (result?.canceled) {
        return result;
    }

    if (result?.success === false) {
        throw new Error(
            result.message ||
            result.error ||
            "Operation failed"
        );
    }

    return result;
}

export const importExportService = {

    exportTasks(format = "json") {
        return invoke("exportTasks", format);
    },

    exportNotes(format = "json") {
        return invoke("exportNotes", format);
    },

    exportAllData() {
        return invoke("exportAllData");
    },

    previewImportTasks() {
        return invoke("previewImportTasks");
    },

    previewImportNotes() {
        return invoke("previewImportNotes");
    },

    importTasks(records) {
        return invoke("importTasks", records);
    },

    importNotes(records) {
        return invoke("importNotes", records);
    }

};

export default importExportService;
