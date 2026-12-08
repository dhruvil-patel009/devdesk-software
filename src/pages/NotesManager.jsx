
import { useEffect, useState } from "react";

import {
    NotebookPen,
    Pin,
    Folder,
    Plus
} from "lucide-react";

import StatCard from "../components/common/StatCard";

import NoteCard from "../components/notes/NoteCard";
import NoteForm from "../components/notes/NoteForm";
import NoteFilters from "../components/notes/NoteFilters";

import noteService from "../services/noteService";

export default function NotesManager() {

    const [notes, setNotes] = useState([]);

    const [search, setSearch] = useState("");
    const [category, setCategory] = useState("ALL");
    const [pinnedOnly, setPinnedOnly] = useState(false);

    const [showForm, setShowForm] = useState(false);
    const [editingNote, setEditingNote] = useState(null);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    // Fetch notes from SQLite

    async function loadNotes() {

        const data = await noteService.getAll();

        if (!Array.isArray(data)) {
            throw new Error("Invalid notes response");
        }

        setNotes(data);
    }

    // Initial page loading

    useEffect(() => {

        loadNotes()
            .catch(err => setError(err.message))
            .finally(() => setLoading(false));

    }, []);

    // Common operation handler

    async function executeAction(
        action,
        successMessage
    ) {

        setSaving(true);
        setError("");
        setMessage("");

        try {

            const result = await action();

            if (
                result === false ||
                result?.success === false
            ) {
                throw new Error(
                    result?.message || "Operation failed"
                );
            }

            await loadNotes();

            setMessage(successMessage);

            return true;

        } catch (err) {

            setError(err.message);

            return false;

        } finally {

            setSaving(false);

        }
    }

    // Create or update note

    async function handleSave(formData) {

        const success = await executeAction(

            () => editingNote

                ? noteService.update(
                    editingNote.id,
                    formData
                )

                : noteService.create(formData),

            editingNote
                ? "Note updated successfully"
                : "Note created successfully"
        );

        if (success) {

            setShowForm(false);
            setEditingNote(null);

        }
    }

    async function handleAutoSave(id, formData) {

        const result = await noteService.update(
            id,
            formData
        );

        if (
            result === false ||
            result?.success === false
        ) {
            throw new Error(
                result?.message || "Auto save failed"
            );
        }

        await loadNotes();
    }

    // Open edit form

    function handleEdit(note) {

        setEditingNote(note);
        setShowForm(true);

    }

    // Delete note

    async function handleDelete(id) {

        const confirmed = window.confirm(
            "Are you sure you want to delete this note?"
        );

        if (!confirmed) return;

        await executeAction(

            () => noteService.remove(id),

            "Note deleted successfully"

        );
    }

    // Pin or unpin note

    async function handlePin(note) {

        const pinned = Number(note.is_pinned) === 1;

        await executeAction(

            () => noteService.pin(
                note.id,
                !pinned
            ),

            pinned
                ? "Note unpinned successfully"
                : "Note pinned successfully"

        );
    }

    // Dashboard statistics

    const pinnedCount = notes.filter(
        note => Number(note.is_pinned) === 1
    ).length;

    const categories = [
        ...new Set(
            notes.map(
                note => note.category || "General"
            )
        )
    ].sort();

    // Search and filters

    const filteredNotes = notes.filter(note => {

        const keyword = search.trim().toLowerCase();

        const matchesSearch =
            `${note.title} ${note.content || ""}`
                .toLowerCase()
                .includes(keyword);

        const matchesCategory =
            category === "ALL" ||
            (note.category || "General") === category;

        const matchesPinned =
            !pinnedOnly ||
            Number(note.is_pinned) === 1;

        return (
            matchesSearch &&
            matchesCategory &&
            matchesPinned
        );

    }).sort((a, b) => {

        // Pinned notes always appear first

        const pinDifference =
            Number(b.is_pinned || 0) -
            Number(a.is_pinned || 0);

        if (pinDifference !== 0) {
            return pinDifference;
        }

        return String(b.updated_at || "")
            .localeCompare(
                String(a.updated_at || "")
            );
    });

    return (
        <div>

            <header className="task-page-header">

                <div>

                    <h1>Notes Manager</h1>

                    <p className="subtitle">
                        Capture and organize your ideas
                    </p>

                </div>

                <button
                    disabled={saving || showForm}
                    onClick={() => {
                        setEditingNote(null);
                        setShowForm(true);
                    }}
                >
                    <Plus size={18} />
                    New Note
                </button>

            </header>

            <div className="stats-grid">

                <StatCard
                    title="Total Notes"
                    value={notes.length}
                    icon={NotebookPen}
                    color="#818cf8"
                />

                <StatCard
                    title="Pinned Notes"
                    value={pinnedCount}
                    icon={Pin}
                    color="#fbbf24"
                />

                <StatCard
                    title="Categories"
                    value={categories.length}
                    icon={Folder}
                    color="#4ade80"
                />

            </div>

            {error && (
                <p className="error" role="alert">
                    {error}
                </p>
            )}

            {message && (
                <p className="success" role="status">
                    {message}
                </p>
            )}

            {showForm && (

                <NoteForm
                    key={editingNote?.id ?? "new"}
                    note={editingNote}
                    saving={saving}
                    onSave={handleSave}
                    onAutoSave={handleAutoSave}
                    onCancel={() => {
                        setShowForm(false);
                        setEditingNote(null);
                    }}
                />

            )}

            <NoteFilters
                search={search}
                setSearch={setSearch}
                category={category}
                setCategory={setCategory}
                categories={categories}
                pinnedOnly={pinnedOnly}
                setPinnedOnly={setPinnedOnly}
            />

            <p className="subtitle">

                Showing {filteredNotes.length} of{" "}
                {notes.length} notes

            </p>

            {loading ? (

                <p>Loading notes...</p>

            ) : filteredNotes.length === 0 ? (

                <div className="card empty-notes">

                    <NotebookPen size={42} />

                    <h2>No notes found</h2>

                    <p className="subtitle">
                        Create a new note or change filters.
                    </p>

                </div>

            ) : (

                <div className="notes-grid">

                    {filteredNotes.map(note => (

                        <NoteCard
                            key={note.id}
                            note={note}
                            busy={saving || showForm}
                            onEdit={handleEdit}
                            onDelete={handleDelete}
                            onPin={handlePin}
                        />

                    ))}

                </div>

            )}

        </div>
    );
}
