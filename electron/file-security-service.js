const fs = require("node:fs/promises");
const path = require("node:path");
const { app } = require("electron");

const {
    validateFileName,
    validateFilePath
} = require("./validation-service");

let allowedRoot = null;

function isInsideRoot(root, target) {

    const relative = path.relative(
        root,
        target
    );

    return (
        relative === "" ||
        (
            relative !== ".." &&
            !relative.startsWith(
                ".." + path.sep
            ) &&
            !path.isAbsolute(relative)
        )
    );
}

async function getProtectedRoot() {

    return fs.realpath(
        app.getPath("userData")
    );
}

async function rejectProtectedPath(target) {

    const protectedRoot =
        await getProtectedRoot();

    if (
        isInsideRoot(protectedRoot, target) ||
        isInsideRoot(target, protectedRoot)
    ) {
        throw new Error(
            "Application data is protected"
        );
    }
}

async function authorizeFolder(folderPath) {

    const normalized =
        validateFilePath(folderPath);

    const realPath =
        await fs.realpath(normalized);

    const stats =
        await fs.stat(realPath);

    if (!stats.isDirectory()) {
        throw new Error(
            "Selected path is not a folder"
        );
    }

    await rejectProtectedPath(realPath);

    allowedRoot = realPath;

    return realPath;
}

function getAllowedRoot() {
    return allowedRoot;
}

function clearAllowedRoot() {
    allowedRoot = null;
}

async function assertAuthorizedPath(
    filePath,
    allowRoot = true
) {
    if (!allowedRoot) {
        throw new Error(
            "Please select a folder first"
        );
    }

    const normalized =
        validateFilePath(filePath);

    if (
        !isInsideRoot(
            allowedRoot,
            normalized
        )
    ) {
        throw new Error(
            "Access outside selected folder denied"
        );
    }

    const realPath =
        await fs.realpath(normalized);

    if (
        !isInsideRoot(
            allowedRoot,
            realPath
        )
    ) {
        throw new Error(
            "Unauthorized file target"
        );
    }

    await rejectProtectedPath(realPath);

    if (
        !allowRoot &&
        path.relative(
            allowedRoot,
            realPath
        ) === ""
    ) {
        throw new Error(
            "Selected root folder cannot be modified"
        );
    }

    return realPath;
}

async function assertNewPath(
    parentPath,
    fileName
) {
    const parent =
        await assertAuthorizedPath(
            parentPath
        );

    const stats =
        await fs.stat(parent);

    if (!stats.isDirectory()) {
        throw new Error(
            "Parent must be a folder"
        );
    }

    const safeName =
        validateFileName(fileName);

    const target =
        path.join(parent, safeName);

    if (
        !isInsideRoot(
            allowedRoot,
            target
        )
    ) {
        throw new Error(
            "Unauthorized destination"
        );
    }

    await rejectProtectedPath(target);

    try {
        await fs.lstat(target);
    } catch (error) {
        if (error.code === "ENOENT") {
            return target;
        }

        throw error;
    }

    throw new Error(
        "Destination already exists"
    );
}

module.exports = {
    authorizeFolder,
    getAllowedRoot,
    clearAllowedRoot,
    isInsideRoot,
    assertAuthorizedPath,
    assertNewPath
};
