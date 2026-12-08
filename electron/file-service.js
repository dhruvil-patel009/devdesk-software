
const fs = require("node:fs/promises");
const path = require("node:path");
const { shell } = require("electron");

const {
    authorizeFolder,
    getAllowedRoot,
    assertAuthorizedPath,
    assertNewPath
} = require("./file-security-service");

async function setRoot(folderPath) {
    const root = await authorizeFolder(folderPath);
    return readFolder(root);
}

async function readFolder(folderPath) {
    const folder = await assertAuthorizedPath(folderPath);
    const rootFolder = getAllowedRoot();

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
    const targetPath = await assertNewPath(
        folderPath,
        name
    );

    await fs.mkdir(targetPath);

    return { success: true };
}

async function renameItem(oldPath, newName) {
    const source = await assertAuthorizedPath(
        oldPath,
        false
    );

    const destination = await assertNewPath(
        path.dirname(source),
        newName
    );

    await fs.rename(source, destination);

    return { success: true };
}

async function copyFile(filePath, folderPath, newName) {
    const source = await assertAuthorizedPath(
        filePath,
        false
    );

    const stats = await fs.stat(source);

    if (!stats.isFile()) {
        throw new Error("Only files can be copied");
    }

    const destination = await assertNewPath(
        folderPath,
        newName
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
    const source = await assertAuthorizedPath(
        filePath,
        false
    );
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
    const source = await assertAuthorizedPath(
        targetPath,
        false
    );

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