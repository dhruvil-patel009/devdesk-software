
const fs = require("node:fs/promises");
const path = require("node:path");
const { shell } = require("electron");

let rootFolder = null;

async function setRoot(folderPath) {
    rootFolder = await fs.realpath(folderPath);
    return readFolder(rootFolder);
}

async function safePath(targetPath) {
    if (!rootFolder) {
        throw new Error("Select a folder first");
    }

    const resolved = await fs.realpath(targetPath);
    const relative = path.relative(rootFolder, resolved);

    if (
        relative === ".." ||
        relative.startsWith(".." + path.sep) ||
        path.isAbsolute(relative)
    ) {
        throw new Error("Access outside selected folder");
    }

    return resolved;
}

function validateName(name) {
    if (
        typeof name !== "string" ||
        !name.trim() ||
        name === "." ||
        name === ".." ||
        /[<>:"/\\|?*\x00-\x1F]/.test(name) ||
        /[. ]$/.test(name) ||
        /^(CON|PRN|AUX|NUL|COM[1-9]|LPT[1-9])(\.|$)/i.test(name)
    ) {
        throw new Error("Invalid file or folder name");
    }

    return name;
}

async function safeItem(targetPath) {
    const info = await fs.lstat(targetPath);

    if (info.isSymbolicLink()) {
        throw new Error("Symbolic links are not supported");
    }

    const resolved = await safePath(targetPath);

    if (resolved === rootFolder) {
        throw new Error("Cannot modify the root folder");
    }

    return resolved;
}

async function readFolder(folderPath) {
    const folder = await safePath(folderPath);

    const entries = await fs.readdir(folder, {
        withFileTypes: true
    });

    const items = [];

    for (const entry of entries) {
        if (entry.isSymbolicLink()) continue;

        const fullPath = path.join(folder, entry.name);

        try {
            const stats = await fs.lstat(fullPath);

            if (stats.isSymbolicLink()) continue;

            items.push({
                name: entry.name,
                path: fullPath,
                isDirectory: stats.isDirectory(),
                size: stats.size,
                modified: stats.mtime.toISOString(),
                extension: path.extname(entry.name)
            });

        } catch (error) {
            console.warn("Skipped:", entry.name);
        }
    }

    items.sort((a, b) =>
        Number(b.isDirectory) - Number(a.isDirectory)
        || a.name.localeCompare(b.name)
    );

    return {
        currentPath: folder,
        parentPath: folder === rootFolder
            ? null
            : path.dirname(folder),
        items
    };
}

async function createFolder(folderPath, name) {
    const folder = await safePath(folderPath);

    await fs.mkdir(
        path.join(folder, validateName(name))
    );

    return { success: true };
}

async function renameItem(oldPath, newName) {
    const source = await safeItem(oldPath);

    const destination = path.join(
        path.dirname(source),
        validateName(newName)
    );

    try {
        await fs.lstat(destination);
        throw new Error("Name already exists");
    } catch (error) {
        if (error.code !== "ENOENT") throw error;
    }

    await fs.rename(source, destination);

    return { success: true };
}

async function copyFile(filePath, folderPath, newName) {
    const source = await safeItem(filePath);
    const folder = await safePath(folderPath);

    const stats = await fs.stat(source);

    if (!stats.isFile()) {
        throw new Error("Only files can be copied");
    }

    const destination = path.join(
        folder,
        validateName(newName)
    );

    const { constants } = require("node:fs");

    await fs.copyFile(
        source,
        destination,
        constants.COPYFILE_EXCL
    );

    return { success: true };
}

async function openFile(filePath) {
    const source = await safeItem(filePath);
    const stats = await fs.stat(source);

    if (!stats.isFile()) {
        throw new Error("Not a regular file");
    }

    const allowed = [
        ".txt", ".md", ".pdf",
        ".doc", ".docx", ".xls", ".xlsx", ".ppt", ".pptx",
        ".png", ".jpg", ".jpeg", ".webp",
        ".csv", ".json"
    ];

    if (!allowed.includes(
        path.extname(source).toLowerCase()
    )) {
        throw new Error("File type not supported");
    }

    const error = await shell.openPath(source);

    if (error) throw new Error(error);

    return { success: true };
}

async function deleteItem(targetPath) {
    const source = await safeItem(targetPath);

    await shell.trashItem(source);

    return { success: true };
}

module.exports = {
    setRoot,
    readFolder,
    createFolder,
    renameItem,
    copyFile,
    openFile,
    deleteItem
};