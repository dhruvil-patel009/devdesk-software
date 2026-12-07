
import { useState } from "react";

export default function TaskForm({
    task,
    onSave,
    onCancel,
    saving
}) {
    const [form, setForm] = useState({
        title: task?.title || "",
        description: task?.description || "",
        priority: task?.priority || "MEDIUM",
        due_date: task?.due_date || ""
    });

    function handleChange(event) {
        const { name, value } = event.target;

        setForm(previous => ({
            ...previous,
            [name]: value
        }));
    }

    async function handleSubmit(event) {
        event.preventDefault();

        if (!form.title.trim()) return;

        await onSave({
            ...form,
            title: form.title.trim(),
            description: form.description.trim()
        });
    }

    return (
        <form
            className="card task-form"
            onSubmit={handleSubmit}
        >
            <h2>
                {task ? "Edit Task" : "Create New Task"}
            </h2>

            <label>Task Title</label>

            <input
                name="title"
                value={form.title}
                onChange={handleChange}
                placeholder="Enter task title"
                required
            />

            <label>Description</label>

            <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder="Enter description"
                rows={4}
            />

            <div className="form-grid">

                <div>
                    <label>Priority</label>

                    <select
                        name="priority"
                        value={form.priority}
                        onChange={handleChange}
                    >
                        <option value="LOW">Low</option>
                        <option value="MEDIUM">Medium</option>
                        <option value="HIGH">High</option>
                    </select>
                </div>

                <div>
                    <label>Due Date</label>

                    <input
                        type="date"
                        name="due_date"
                        value={form.due_date}
                        onChange={handleChange}
                    />
                </div>

            </div>

            <div className="task-actions">

                <button
                    type="submit"
                    disabled={saving}
                >
                    {saving
                        ? "Saving..."
                        : task
                            ? "Update Task"
                            : "Create Task"}
                </button>

                <button
                    type="button"
                    className="secondary-btn"
                    onClick={onCancel}
                    disabled={saving}
                >
                    Cancel
                </button>

            </div>

        </form>
    );
}