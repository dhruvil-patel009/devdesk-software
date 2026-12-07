
(() => {

    const $ = id => document.getElementById(id);
    const api = window.desktopAPI;

    let currentPath = null;
    let parentPath = null;
    let items = [];
    let pendingAction = null;
    let busy = false;

    function message(text, error = false) {
        $("fmMessage").textContent = text;

        $("fmMessage").style.color = error
            ? "#f87171"
            : "#4ade80";
    }

    function formatSize(bytes) {
        if (bytes === 0) return "0 B";

        const units = ["B", "KB", "MB", "GB", "TB"];

        const index = Math.min(
            Math.floor(Math.log(bytes) / Math.log(1024)),
            units.length - 1
        );

        return (
            bytes / Math.pow(1024, index)
        ).toFixed(index === 0 ? 0 : 2)
            + " " + units[index];
    }

    function updateStats() {
        const folders = items.filter(
            item => item.isDirectory
        ).length;

        $("fmTotal").textContent = items.length;
        $("fmFolders").textContent = folders;
        $("fmFiles").textContent = items.length - folders;
    }

    function applyFolder(data) {
        if (!data) return;

        currentPath = data.currentPath;
        parentPath = data.parentPath;
        items = data.items;

        $("fmPath").textContent = currentPath;

        $("fmBack").disabled = !parentPath;
        $("fmRefresh").disabled = false;
        $("fmNewFolder").disabled = false;

        updateStats();
        renderFiles();
    }

    async function runAction(action) {
        if (busy) return;

        busy = true;

        try {
            await action();
        } catch (error) {
            message(error.message, true);
        } finally {
            busy = false;
        }
    }

    async function loadFolder(folder) {
        const data = await api.readFileManagerFolder(folder);

        applyFolder(data);
    }

    function createButton(text, action, className) {
        const button = document.createElement("button");

        button.type = "button";
        button.textContent = text;

        if (className) {
            button.className = className;
        }

        button.addEventListener("click", () => {
            runAction(action);
        });

        return button;
    }

    function createCell(row, text) {
        const cell = document.createElement("td");

        cell.textContent = text;
        row.appendChild(cell);

        return cell;
    }

    function renderFiles() {
        const search = $("fmSearch")
            .value.toLowerCase().trim();

        const filtered = items.filter(item =>
            item.name.toLowerCase().includes(search)
        );

        const list = $("fmList");

        list.replaceChildren();

        if (!filtered.length) {
            const row = document.createElement("tr");
            const cell = createCell(row, "No items found");

            cell.colSpan = 5;
            list.appendChild(row);
            return;
        }

        filtered.forEach(item => {

            const row = document.createElement("tr");

            const nameCell = createCell(
                row,
                (item.isDirectory ? "📁 " : "📄 ")
                + item.name
            );

            nameCell.className = "fm-name";

            nameCell.addEventListener("dblclick", () => {
                runAction(() => openItem(item));
            });

            createCell(
                row,
                item.isDirectory
                    ? "Folder"
                    : item.extension || "File"
            );

            createCell(
                row,
                item.isDirectory
                    ? "—"
                    : formatSize(item.size)
            );

            createCell(
                row,
                new Date(item.modified).toLocaleString()
            );

            const actions = document.createElement("td");

            actions.appendChild(
                createButton("Open", () => openItem(item))
            );

            actions.appendChild(
                createButton("Rename", () => {
                    showForm("Rename item", item.name, name =>
                        api.renameFileManagerItem({
                            oldPath: item.path,
                            newName: name
                        })
                    );
                })
            );

            if (!item.isDirectory) {
                actions.appendChild(
                    createButton("Copy", () => {
                        showForm(
                            "Copy file",
                            "Copy-" + item.name,
                            name => api.copyFileManagerItem({
                                filePath: item.path,
                                folder: currentPath,
                                newName: name
                            })
                        );
                    })
                );
            }

            actions.appendChild(
                createButton(
                    "Delete",
                    () => removeItem(item),
                    "delete-btn"
                )
            );

            row.appendChild(actions);
            list.appendChild(row);
        });
    }

    async function openItem(item) {
        if (item.isDirectory) {
            closeForm();
            await loadFolder(item.path);
        } else {
            await api.openFileManagerItem(item.path);
        }
    }

    function showForm(title, name, action) {
        pendingAction = action;

        $("fmActionHeading").textContent = title;
        $("fmActionName").value = name;
        $("fmActionForm").hidden = false;

        $("fmActionName").focus();
    }

    function closeForm() {
        pendingAction = null;
        $("fmActionForm").hidden = true;
    }

    async function removeItem(item) {
        const confirmed = confirm(
            `Move "${item.name}" to Recycle Bin?`
        );

        if (!confirmed) return;

        closeForm();

        await api.deleteFileManagerItem(item.path);

        await loadFolder(currentPath);

        message("Item moved to Recycle Bin");
    }

    $("fmSelect").addEventListener("click", () => {
        runAction(async () => {
            const data = await api.selectFileManagerFolder();

            if (data) {
                closeForm();
                applyFolder(data);
                message("Folder loaded successfully");
            }
        });
    });

    $("fmBack").addEventListener("click", () => {
        if (!parentPath) return;

        runAction(async () => {
            closeForm();
            await loadFolder(parentPath);
        });
    });

    $("fmRefresh").addEventListener("click", () => {
        if (!currentPath) return;

        runAction(() => loadFolder(currentPath));
    });

    $("fmNewFolder").addEventListener("click", () => {
        if (!currentPath || busy) return;

        showForm("Create new folder", "", name =>
            api.createFileManagerFolder({
                folder: currentPath,
                name
            })
        );
    });

    $("fmActionSave").addEventListener("click", () => {
        runAction(async () => {
            const name = $("fmActionName").value.trim();

            if (!name || !pendingAction) return;

            await pendingAction(name);

            closeForm();

            await loadFolder(currentPath);

            message("Operation completed successfully");
        });
    });

    $("fmActionCancel").addEventListener(
        "click", closeForm
    );

    $("fmSearch").addEventListener(
        "input", renderFiles
    );

    renderFiles();

})();