
import {
    useMemo,
    useRef,
    useState
} from "react";

import { Save, X } from "lucide-react";

import { useSettings } from
    "../../context/SettingsContext";

import useAutoSave from
    "../../hooks/useAutoSave";

import noteService from
    "../../services/noteService";

export default function NoteForm({
    note,
    onSave,
    onAutoSave,
    onCancel,
    saving
}) {

    const { settings } = useSettings();

    const [form, setForm] = useState({
        title: note?.title || "",
        content: note?.content || "",
        category: note?.category || "General"
    });

    const lastSaved = useRef(
        JSON.stringify(form)
    );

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

    const autoSaveData = useMemo(() => ({
        id: note?.id,
        title: form.title,
        category: form.category,
        content: form.content
    }), [
        note?.id,
        form.title,
        form.category,
        form.content
    ]);

    const saveStatus = useAutoSave({
        data: autoSaveData,
        enabled:
            settings.autoSaveNotes &&
            Boolean(note?.id),
        onSave: async (data) => {
            await noteService.update(data.id, {
                title: data.title,
                category: data.category,
                content: data.content
            });

            lastSaved.current = JSON.stringify({
                title: data.title,
                content: data.content,
                category: data.category
            });
        },
        delay: 1500
    });

    // Handle input changes

    function handleChange(event) {

        const { name, value } = event.target;

        setForm(previous => ({
            ...previous,
            [name]: value
        }));
    }

    // Manual Save

    async function handleSubmit(event) {

        event.preventDefault();

        if (saving || saveStatus === "saving") return;

        if (!form.title.trim()) return;

        await onSave({
            ...form,
            title: form.title.trim()
        });
    }

    // Close Protection

    function handleClose() {

        if (saving || saveStatus === "saving") return;

        if (isDirty) {

            const confirmed = window.confirm(
                "Discard unsaved changes?"
            );

            if (!confirmed) return;
        }

        onCancel();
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

                {settings.autoSaveNotes && isEditing && (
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

            {settings.autoSaveNotes && note?.id && (
                <div className="autosave-status">
                    {saveStatus === "pending" &&
                        "Unsaved changes..."}

                    {saveStatus === "saving" &&
                        "Saving changes..."}

                    {saveStatus === "saved" &&
                        "All changes saved"}

                    {saveStatus === "error" &&
                        "Auto save failed. Save manually."}
                </div>
            )}

            <div className="task-actions">

                <button
                    type="submit"
                    disabled={saving || saveStatus === "saving"}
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
                    disabled={saving || saveStatus === "saving"}
                >
                    <X size={17} />
                    Close
                </button>

            </div>

        </form>
    );
}
