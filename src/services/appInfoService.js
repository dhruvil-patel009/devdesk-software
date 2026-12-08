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
            "Operation failed"
        );
    }

    return result;
}

export const appInfoService = {

    getInfo() {
        return invoke("getApplicationInfo");
    },

    getStorage() {
        return invoke("getStorageInfo");
    },

    openDatabaseFolder() {
        return invoke("openDatabaseFolder");
    }

};

export default appInfoService;
