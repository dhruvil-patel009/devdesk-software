async function invoke(method) {

    const api = window.desktopAPI;

    if (
        !api ||
        typeof api[method] !== "function"
    ) {
        throw new Error(
            `${method} is not available`
        );
    }

    const result = await api[method]();

    if (result?.success === false) {

        throw new Error(
            result.message ||
            "Update operation failed"
        );
    }

    return result;
}

const updateService = {

    getStatus() {
        return invoke("getUpdateStatus");
    },

    check() {
        return invoke("checkForUpdates");
    },

    download() {
        return invoke("downloadUpdate");
    },

    install() {
        return invoke("installUpdate");
    },

    subscribe(callback) {

        return window.desktopAPI
            ?.onUpdateStatus?.(callback);

    }

};

export default updateService;
