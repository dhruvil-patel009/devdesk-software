
import {
    useState,
    useEffect,
    useRef
} from "react";

import { Save, X } from "lucide-react";

import useDebounce from "../../hooks/useDebounce";

export default function NoteForm({
    note,
    onSave,
    onAutoSave,
    onCancel,
    saving
}) {

    const [form, setForm] = useState({
        title: note?.title || "",
        content: note?.content || "",
        category: note?.category || "General"
    });

    const [saveStatus, setSaveStatus] =
        useState("saved");

    const [autoSaving, setAutoSaving] =
        useState(false);

    const [retry, setRetry] = useState(0);

    const lastSaved = useRef(
        JSON.stringify(form)
    );

    const inFlight = useRef(false);

    const debouncedForm = useDebounce(form, 800);

    const isEditing = note?.id != null;

    const isDirty =
        JSON.stringify(form) !== lastSaved.current;

    const categories = [
        ...new Set([
            "General",
            "Coding",
            "Work",
            "Personal",
            "Ideas",
            "Learning",
            form.category
        ])
    ];

    // Auto Save Effect

    useEffect(() => {

        if (!isEditing || saving || autoSaving) return;

        if (!debouncedForm.title.trim()) return;

        const currentData =
            JSON.stringify(debouncedForm);

        if (currentData === lastSaved.current) return;

        if (currentData !== JSON.stringify(form)) return;

        if (saveStatus === "error") return;

        if (inFlight.current) return;

        inFlight.current = true;

        setAutoSaving(true);
        setSaveStatus("saving");

        async function saveNote() {

            try {

                await onAutoSave(
                    note.id,
                    debouncedForm
                );

                lastSaved.current = currentData;

                setSaveStatus("saved");

            } catch (error) {

                console.error("Auto save failed:", error);

                setSaveStatus("error");

            } finally {

                inFlight.current = false;

                setAutoSaving(false);

            }
        }

        saveNote();

    }, [
        debouncedForm,
        form,
        isEditing,
        note?.id,
        saving,
        autoSaving,
        saveStatus,
        retry,
        onAutoSave
    ]);

    // Handle input changes

    function handleChange(event) {

        const { name, value } = event.target;

        setForm(previous => ({
            ...previous,
            [name]: value
        }));

        setSaveStatus("unsaved");
    }

    // Manual Save

    async function handleSubmit(event) {

        event.preventDefault();

        if (inFlight.current || saving) return;

        if (!form.title.trim()) return;

        await onSave({
            ...form,
            title: form.title.trim()
        });
    }

    // Close Protection

    function handleClose() {

        if (inFlight.current || saving) return;

        if (isDirty) {

            const confirmed = window.confirm(
                "Discard unsaved changes?"
            );

            if (!confirmed) return;
        }

        onCancel();
    }

    // Save Status Message

    function getStatusMessage() {

        if (!isEditing) {
            return "Save this note to enable Auto Save";
        }

        if (autoSaving) return "Saving...";

        if (saveStatus === "error") {
            return "Auto save failed";
        }

        if (isDirty) return "Unsaved changes";

        return "All changes saved";
    }

    return (
        <form
            className="card task-form note-editor"
            onSubmit={handleSubmit}
        >

            <div className="note-editor-header">

                <h2>
                    {isEditing
                        ? "Edit Note"
                        : "Create New Note"}
                </h2>

                {isEditing && (
                    <span className="autosave-badge">
                        Auto Save Enabled
                    </span>
                )}

            </div>

            <label htmlFor="note-title">
                Title
            </label>

            <input
                id="note-title"
                name="title"
                value={form.title}
                onChange={handleChange}
                placeholder="Enter note title"
                disabled={saving}
                required
            />

            <label htmlFor="note-category">
                Category
            </label>

            <select
                id="note-category"
                name="category"
                value={form.category}
                onChange={handleChange}
                disabled={saving}
            >
                {categories.map(category => (
                    <option
                        key={category}
                        value={category}
                    >
                        {category}
                    </option>
                ))}
            </select>

            <label htmlFor="note-content">
                Content
            </label>

            <textarea
                id="note-content"
                name="content"
                value={form.content}
                onChange={handleChange}
                placeholder="Write your note..."
                rows={10}
                disabled={saving}
            />

            <div className="note-editor-info">

                <span>
                    {form.content.trim()
                        ? form.content.trim()
                            .split(/\s+/).length
                        : 0} Words
                </span>

                <span>
                    {form.content.length} Characters
                </span>

            </div>

            <div
                role="status"
                className={`autosave-status ${autoSaving
                        ? "saving"
                        : saveStatus === "error"
                            ? "error"
                            : isDirty
                                ? "unsaved"
                                : "saved"
                    }`}
            >
                {getStatusMessage()}
            </div>

            {saveStatus === "error" && (
                <button
                    type="button"
                    disabled={autoSaving || saving}
                    onClick={() => {
                        setSaveStatus("unsaved");
                        setRetry(value => value + 1);
                    }}
                >
                    Retry Save
                </button>
            )}

            <div className="task-actions">

                <button
                    type="submit"
                    disabled={saving || autoSaving}
                >
                    <Save size={17} />

                    {saving
                        ? "Saving..."
                        : isEditing
                            ? "Save & Close"
                            : "Save Note"}
                </button>

                <button
                    type="button"
                    className="secondary-btn"
                    onClick={handleClose}
                    disabled={saving || autoSaving}
                >
                    <X size={17} />
                    Close
                </button>

            </div>

        </form>
    );
}
