
import {
    Pin,
    PinOff,
    Pencil,
    Trash2
} from "lucide-react";

export default function NoteCard({
    note,
    onEdit,
    onDelete,
    onPin,
    busy
}) {
    const pinned = Number(note.is_pinned) === 1;

    return (
        <div className="note-card">

            <div className="note-card-header">

                <span className="note-category">
                    {note.category || "General"}
                </span>

                <button
                    type="button"
                    className="pin-btn"
                    disabled={busy}
                    onClick={() => onPin(note)}
                    title={pinned ? "Unpin note" : "Pin note"}
                    aria-label={pinned ? "Unpin note" : "Pin note"}
                >
                    {pinned
                        ? <PinOff size={18} color="#fbbf24" />
                        : <Pin size={18} />}
                </button>

            </div>

            <h3>{note.title}</h3>

            <p className="note-content">
                {note.content || "No content"}
            </p>

            <div className="task-actions">

                <button
                    disabled={busy}
                    onClick={() => onEdit(note)}
                >
                    <Pencil size={16} />
                    Edit
                </button>

                <button
                    disabled={busy}
                    className="delete-btn"
                    onClick={() => onDelete(note.id)}
                >
                    <Trash2 size={16} />
                    Delete
                </button>

            </div>

        </div>
    );
}
