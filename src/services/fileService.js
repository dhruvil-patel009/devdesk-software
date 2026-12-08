
function getDesktopAPI() {
    if (!window.desktopAPI) {
        throw new Error("Electron Bridge not connected");
    }

    return window.desktopAPI;
}

async function invoke(method, ...args) {
    const api = getDesktopAPI();

    if (typeof api[method] !== "function") {
        throw new Error(`${method} is not available`);
    }

    const result = await api[method](...args);

    if (result?.success === false) {
        throw new Error(
            result.message ||
            result.error ||
            "File operation failed"
        );
    }

    return result;
}

export const fileService = {

    selectFolder() {
        return invoke("selectFileManagerFolder");
    },

    readFolder(folder) {
        return invoke(
            "readFileManagerFolder",
            folder
        );
    },

    createFolder(data) {
        return invoke(
            "createFileManagerFolder",
            data
        );
    },

    renameItem(data) {
        return invoke(
            "renameFileManagerItem",
            data
        );
    },

    copyItem(data) {
        return invoke(
            "copyFileManagerItem",
            data
        );
    },

    openItem(filePath) {
        return invoke(
            "openFileManagerItem",
            filePath
        );
    },

    deleteItem(filePath) {
        return invoke(
            "deleteFileManagerItem",
            filePath
        );
    }

};

export default fileService;
