
async function invoke(method, ...args) {
    const api = window.desktopAPI;

    if (!api) {
        throw new Error("Electron Bridge not connected");
    }

    if (typeof api[method] !== "function") {
        throw new Error(`${method} is not available`);
    }

    return await api[method](...args);
}

export const settingsService = {

    getSettings() {
        return invoke("getSettings");
    },

    updateSettings(data) {
        return invoke("updateSettings", data);
    },

    resetSettings() {
        return invoke("resetSettings");
    },

    getSettingsPath() {
        return invoke("getSettingsPath");
    },

    getAppInfo() {
        return invoke("getAppInfo");
    }

};

export default settingsService;
