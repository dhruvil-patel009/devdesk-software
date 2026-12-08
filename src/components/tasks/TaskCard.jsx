
import {
    Pencil,
    Trash2,
    CheckCircle,
    RotateCcw,
    Calendar
} from "lucide-react";

export default function TaskCard({
    task,
    onEdit,
    onDelete,
    onToggle,
    busy
}) {
    const completed =
        task.status === "COMPLETED";

    const priority =
        task.priority || "MEDIUM";

    return (
        <div className="task-card">

            <div className="task-card-header">

                <h3>{task.title}</h3>

                <span className={
                    `status-tag ${completed
                        ? "completed"
                        : "pending"}`
                }>
                    {task.status}
                </span>

            </div>

            <p className="subtitle">
                {task.description || "No description"}
            </p>

            <div className="task-meta">

                <span className={
                    `priority-tag ${priority.toLowerCase()}`
                }>
                    {priority}
                </span>

                <span>
                    <Calendar size={15} />

                    {task.due_date || "No due date"}
                </span>

            </div>

            <div className="task-actions">

                <button
                    disabled={busy}
                    className="complete-btn"
                    onClick={() => onToggle(task)}
                >
                    {completed
                        ? <RotateCcw size={16} />
                        : <CheckCircle size={16} />}

                    {completed ? "Reopen" : "Complete"}
                </button>

                <button
                    disabled={busy}
                    onClick={() => onEdit(task)}
                >
                    <Pencil size={16} />
                    Edit
                </button>

                <button
                    disabled={busy}
                    className="delete-btn"
                    onClick={() => onDelete(task.id)}
                >
                    <Trash2 size={16} />
                    Delete
                </button>

            </div>

        </div>
    );
}