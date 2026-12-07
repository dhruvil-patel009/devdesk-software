
(() => {
    const $ = id => document.getElementById(id);

    let notes = [];
    let autoSaveTimer;
    let saving = false;
    let dirty = false;

    const form = $("noteForm");
    const formCard = $("noteFormCard");

    function showMessage(message, error = false) {
        $("noteMessage").textContent = message;

        $("noteMessage").style.color = error
            ? "#f87171"
            : "#4ade80";
    }

    async function loadNotes() {
        try {
            notes = await window.desktopAPI.getNotes();

            $("totalNotes").textContent = notes.length;

            $("pinnedNotes").textContent =
                notes.filter(n => n.is_pinned === 1)
                    .length;

            renderNotes();

        } catch (error) {
            showMessage(error.message, true);
        }
    }

    function createElement(tag, text, className) {
        const el = document.createElement(tag);

        if (text !== undefined) {
            el.textContent = text;
        }

        if (className) {
            el.className = className;
        }

        return el;
    }

    function createButton(text, className, action) {
        const button = createElement(
            "button", text, className
        );

        button.type = "button";
        button.addEventListener("click", action);

        return button;
    }

    function renderNotes() {
        const search = $("searchNotes")
            .value.toLowerCase().trim();

        const category =
            $("noteCategoryFilter").value;

        const filtered = notes.filter(note => {
            const text =
                note.title + " " + (note.content || "");

            return text.toLowerCase().includes(search)
                && (
                    category === "ALL" ||
                    note.category === category
                );
        });

        const list = $("notesList");

        list.replaceChildren();

        if (!filtered.length) {
            list.textContent = "No notes found.";
            return;
        }

        filtered.forEach(note => {
            const card = createElement(
                "article", undefined, "note-card"
            );

            const title = createElement(
                "h3", note.title
            );

            const content = createElement(
                "p", note.content || "Empty note",
                "note-preview"
            );

            const categoryLabel = createElement(
                "span",
                note.category,
                "note-category"
            );

            const pinBtn = createButton(
                note.is_pinned ? "Unpin" : "Pin",
                "pin-btn",
                () => togglePin(note)
            );

            const editBtn = createButton(
                "Edit",
                "secondary-btn",
                () => openNote(note)
            );

            const deleteBtn = createButton(
                "Delete",
                "delete-btn",
                () => removeNote(note.id)
            );

            const actions = createElement(
                "div", undefined, "task-actions"
            );

            actions.append(pinBtn, editBtn, deleteBtn);

            card.append(
                title,
                categoryLabel,
                content,
                actions
            );

            if (note.is_pinned) {
                card.classList.add("pinned");
            }

            list.appendChild(card);
        });
    }

    function canSwitchNote() {
        if (saving) return false;

        if (dirty && !confirm(
            "Discard unsaved changes?"
        )) {
            return false;
        }

        clearTimeout(autoSaveTimer);
        dirty = false;

        return true;
    }

    function openNewNote() {
        if (!canSwitchNote()) return;

        form.reset();

        $("editNoteId").value = "";
        $("noteFormHeading").textContent =
            "Create Note";

        $("noteSaveStatus").textContent = "";

        formCard.hidden = false;
        $("noteTitle").focus();
    }

    function openNote(note) {
        if (!canSwitchNote()) return;

        $("editNoteId").value = note.id;
        $("noteTitle").value = note.title;
        $("noteContent").value = note.content || "";
        $("noteCategory").value = note.category;

        $("noteFormHeading").textContent =
            "Edit Note";

        $("noteSaveStatus").textContent = "";

        formCard.hidden = false;

        formCard.scrollIntoView({
            behavior: "smooth"
        });
    }

    async function saveNote(isAutoSave = false) {
        if (saving) return;

        clearTimeout(autoSaveTimer);

        const id = $("editNoteId").value;

        const data = {
            title: $("noteTitle").value.trim(),
            content: $("noteContent").value,
            category: $("noteCategory").value
        };

        if (!data.title) {
            if (!isAutoSave) {
                showMessage("Enter note title.", true);
            }
            return;
        }

        saving = true;
        dirty = false;

        $("noteSaveStatus").textContent = "Saving...";

        try {
            let result;

            if (id) {
                result = await window.desktopAPI.editNote({
                    ...data,
                    id: Number(id)
                });
            } else {
                result =
                    await window.desktopAPI.addNote(data);
            }

            if (!result.success) {
                throw new Error("Unable to save note");
            }

            if (!id) {
                $("editNoteId").value = result.id;

                $("noteFormHeading").textContent =
                    "Edit Note";
            }

            $("noteSaveStatus").textContent = dirty
                ? "Unsaved changes"
                : "All changes saved";

            await loadNotes();

        } catch (error) {
            dirty = true;

            $("noteSaveStatus").textContent =
                "Save failed";

            showMessage(error.message, true);

        } finally {
            saving = false;
        }
    }

    function scheduleAutoSave() {
        dirty = true;

        clearTimeout(autoSaveTimer);

        $("noteSaveStatus").textContent =
            "Unsaved changes";

        // New notes require the first manual save.
        if (!$("editNoteId").value) return;

        autoSaveTimer = setTimeout(async () => {
            if (saving) {
                scheduleAutoSave();
                return;
            }

            await saveNote(true);
        }, 1200);
    }

    async function togglePin(note) {
        try {
            const result =
                await window.desktopAPI.pinNote({
                    id: note.id,
                    pinned: !Boolean(note.is_pinned)
                });

            if (!result.success) {
                throw new Error("Note not found");
            }

            await loadNotes();

        } catch (error) {
            showMessage(error.message, true);
        }
    }

    async function removeNote(id) {
        if (saving) return;

        if (!confirm("Delete this note?")) return;

        try {
            if (Number($("editNoteId").value) === id) {
                clearTimeout(autoSaveTimer);
                formCard.hidden = true;
                form.reset();
                dirty = false;
            }

            const result =
                await window.desktopAPI.deleteNote(id);

            if (!result.success) {
                throw new Error("Note not found");
            }

            showMessage("Note deleted.");

            await loadNotes();

        } catch (error) {
            showMessage(error.message, true);
        }
    }

    form.addEventListener("submit", async event => {
        event.preventDefault();
        await saveNote();
    });

    $("newNoteBtn").addEventListener(
        "click", openNewNote
    );

    $("cancelNoteBtn").addEventListener("click", () => {
        if (!canSwitchNote()) return;

        formCard.hidden = true;
        form.reset();
    });

    $("searchNotes").addEventListener(
        "input", renderNotes
    );

    $("noteCategoryFilter").addEventListener(
        "change", renderNotes
    );

    $("noteTitle").addEventListener(
        "input", scheduleAutoSave
    );

    $("noteContent").addEventListener(
        "input", scheduleAutoSave
    );

    $("noteCategory").addEventListener(
        "change", scheduleAutoSave
    );

    loadNotes();
})();
