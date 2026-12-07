
import { useState, useMemo } from "react";

import {
    Files,
    Folder,
    File
} from "lucide-react";

import FileToolbar from "../components/files/FileToolbar";
import FileTable from "../components/files/FileTable";

import fileService from "../services/fileService";

export default function FileManager() {

    const [currentPath, setCurrentPath] = useState("");
    const [items, setItems] = useState([]);
    const [search, setSearch] = useState("");
    const [history, setHistory] = useState([]);

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const [actionModal, setActionModal] = useState(null);
    const [actionName, setActionName] = useState("");

    // Normalize folder response

    function extractPath(result) {

        if (typeof result === "string") {
            return result;
        }

        return (
            result?.currentPath ||
            result?.folderPath ||
            result?.path ||
            result?.folder ||
            result?.filePaths?.[0] ||
            result?.data?.currentPath ||
            result?.data?.folderPath ||
            result?.data?.path ||
            ""
        );
    }

    // Normalize file items

    function normalizeItems(result) {

        const list = Array.isArray(result)
            ? result
            : result?.items ||
            result?.files ||
            result?.data?.items ||
            result?.data?.files ||
            result?.data;

        if (!Array.isArray(list)) {
            throw new Error(
                "Unknown folder response format"
            );
        }

        return list.map(item => ({

            ...item,

            name: item.name || item.fileName,

            path:
                item.path ||
                item.fullPath ||
                item.filePath,

            isDirectory:
                item.isDirectory ??
                item.isFolder ??
                (
                    item.type === "folder" ||
                    item.type === "directory"
                ),

            size: item.size ?? item.fileSize,

            modified:
                item.modified ||
                item.modifiedAt ||
                item.mtime ||
                item.lastModified

        }));
    }

    // Load folder

    async function loadFolder(folderPath) {

        setLoading(true);
        setError("");
        setMessage("");

        try {

            const result =
                await fileService.readFolder(folderPath);

            console.log("Folder response:", result);

            const normalized = normalizeItems(result);

            setItems(normalized);
            setCurrentPath(folderPath);
            setSearch("");

            setMessage("Folder loaded successfully");

            return true;

        } catch (error) {

            setError(error.message);
            return false;

        } finally {

            setLoading(false);

        }
    }

    // Select folder

    async function handleSelectFolder() {

        setLoading(true);
        setError("");

        try {

            const result =
                await fileService.selectFolder();

            console.log("Selected folder:", result);

            if (
                !result ||
                result.canceled ||
                result.cancelled
            ) {
                return;
            }

            const folderPath = extractPath(result);

            if (!folderPath) {
                throw new Error(
                    "Unknown folder path format"
                );
            }

            const success =
                await loadFolder(folderPath);

            if (success) {
                setHistory([]);
            }

        } catch (error) {

            setError(error.message);

        } finally {

            setLoading(false);

        }
    }

    // Open file or folder

    async function handleOpen(item) {

        if (!item.path) {
            setError("Item path is missing");
            return;
        }

        if (item.isDirectory) {

            const success =
                await loadFolder(item.path);

            if (success) {
                setHistory(previous => [
                    ...previous,
                    currentPath
                ]);
            }

            return;
        }

        setLoading(true);
        setError("");

        try {

            await fileService.openItem(item.path);

            setMessage("File opened successfully");

        } catch (error) {

            setError(error.message);

        } finally {

            setLoading(false);

        }
    }

    // Back navigation

    async function handleBack() {

        if (!history.length) return;

        const previousPath =
            history[history.length - 1];

        const success =
            await loadFolder(previousPath);

        if (success) {

            setHistory(previous =>
                previous.slice(0, -1)
            );

        }
    }

    // Refresh folder

    async function handleRefresh() {

        if (currentPath) {
            await loadFolder(currentPath);
        }
    }

    // Search and filter

    const filteredItems = useMemo(() => {

        const keyword = search.trim().toLowerCase();

        return items
            .filter(item =>
                String(item.name || "")
                    .toLowerCase()
                    .includes(keyword)
            )
            .sort((a, b) => {

                if (a.isDirectory !== b.isDirectory) {
                    return a.isDirectory ? -1 : 1;
                }

                return String(a.name || "")
                    .localeCompare(String(b.name || ""));

            });

    }, [items, search]);

    // Statistics

    const totalFolders = items.filter(
        item => item.isDirectory
    ).length;

    const totalFiles = items.length - totalFolders;

    function handleNewFolder() {
        if (!currentPath) return;

        setError("");
        setMessage("");
        setActionModal({ type: "newFolder" });
        setActionName("");
    }

    function handleRename(item) {
        setError("");
        setMessage("");
        setActionModal({ type: "rename", item });
        setActionName(item.name || "");
    }

    function handleCopy(item) {
        if (item.isDirectory) {
            setMessage("");
            setError("Only files can be copied");
            return;
        }

        setError("");
        setMessage("");
        setActionModal({ type: "copy", item });
        setActionName(`Copy of ${item.name}`);
    }

    async function handleActionSubmit(event) {
        event.preventDefault();

        const trimmed = actionName.trim();

        if (!trimmed || !actionModal) {
            setError("Please enter a valid name");
            return;
        }

        setLoading(true);
        setError("");
        setMessage("");

        try {
            let successMessage = "";

            if (actionModal.type === "newFolder") {
                await fileService.createFolder({
                    folder: currentPath,
                    name: trimmed
                });
                successMessage = "Folder created successfully";
            } else if (actionModal.type === "rename") {
                await fileService.renameItem({
                    oldPath: actionModal.item.path,
                    newName: trimmed
                });
                successMessage = "Item renamed successfully";
            } else if (actionModal.type === "copy") {
                await fileService.copyItem({
                    filePath: actionModal.item.path,
                    folder: currentPath,
                    newName: trimmed
                });
                successMessage = "File copied successfully";
            }

            setActionModal(null);
            setActionName("");
            await loadFolder(currentPath);
            setMessage(successMessage);

        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }

    async function handleDelete(item) {
        const confirmed = window.confirm(
            `Move "${item.name}" to trash?`
        );

        if (!confirmed) return;

        setLoading(true);
        setError("");
        setMessage("");

        try {
            await fileService.deleteItem(item.path);
            await loadFolder(currentPath);
            setMessage("Item moved to trash");
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="page">

            <h1>File Manager</h1>

            <p className="subtitle">
                Explore and organize your local files
            </p>

            <div className="fm-stats">

                <div className="card fm-stat">

                    <div className="fm-stat-header">
                        <span>Total Items</span>
                        <Files size={20} />
                    </div>

                    <h2 style={{ color: "#818cf8" }}>
                        {items.length}
                    </h2>

                </div>

                <div className="card fm-stat">

                    <div className="fm-stat-header">
                        <span>Folders</span>
                        <Folder size={20} />
                    </div>

                    <h2 style={{ color: "#fbbf24" }}>
                        {totalFolders}
                    </h2>

                </div>

                <div className="card fm-stat">

                    <div className="fm-stat-header">
                        <span>Files</span>
                        <File size={20} />
                    </div>

                    <h2 style={{ color: "#4ade80" }}>
                        {totalFiles}
                    </h2>

                </div>

            </div>

            {error && (
                <p style={{ color: "#f87171" }}>
                    {error}
                </p>
            )}

            {message && !error && (
                <p style={{ color: "#4ade80" }}>
                    {message}
                </p>
            )}

            <FileToolbar
                currentPath={currentPath}
                search={search}
                setSearch={setSearch}
                onSelectFolder={handleSelectFolder}
                onBack={handleBack}
                onRefresh={handleRefresh}
                onNewFolder={handleNewFolder}
                loading={loading}
                canGoBack={history.length > 0}
            />

            {actionModal && (
                <form
                    className="card"
                    onSubmit={handleActionSubmit}
                    style={{
                        display: "flex",
                        gap: "10px",
                        alignItems: "center",
                        flexWrap: "wrap"
                    }}
                >
                    <strong>
                        {actionModal.type === "newFolder"
                            ? "New Folder:"
                            : actionModal.type === "rename"
                                ? `Rename "${actionModal.item.name}":`
                                : `Copy "${actionModal.item.name}" as:`}
                    </strong>

                    <input
                        type="text"
                        value={actionName}
                        onChange={e => setActionName(e.target.value)}
                        placeholder="Enter name..."
                        autoFocus
                        style={{ flex: 1, minWidth: "220px" }}
                    />

                    <button type="submit" disabled={loading}>
                        Confirm
                    </button>

                    <button
                        type="button"
                        disabled={loading}
                        onClick={() => {
                            setActionModal(null);
                            setActionName("");
                        }}
                    >
                        Cancel
                    </button>
                </form>
            )}

            <p className="subtitle">
                Showing {filteredItems.length} of{" "}
                {items.length} items
            </p>

            <FileTable
                items={filteredItems}
                currentPath={currentPath}
                loading={loading}
                onOpen={handleOpen}
                onRename={handleRename}
                onCopy={handleCopy}
                onDelete={handleDelete}
            />

        </div>
    );
}
