
import { useEffect, useState } from "react";

import {
    ListTodo,
    CheckCircle,
    Clock,
    AlertCircle,
    Plus
} from "lucide-react";

import StatCard from "../components/common/StatCard";
import TaskForm from "../components/tasks/TaskForm";
import TaskCard from "../components/tasks/TaskCard";
import TaskFilters from "../components/tasks/TaskFilters";

import taskService from "../services/taskService";

export default function TaskManager() {

    const [tasks, setTasks] = useState([]);
    const [search, setSearch] = useState("");
    const [status, setStatus] = useState("ALL");
    const [priority, setPriority] = useState("ALL");

    const [showForm, setShowForm] = useState(false);
    const [editingTask, setEditingTask] = useState(null);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    async function loadTasks() {
        const data = await taskService.getAll();

        if (!Array.isArray(data)) {
            throw new Error("Invalid task response");
        }

        setTasks(data);
    }

    useEffect(() => {
        loadTasks()
            .catch(err => setError(err.message))
            .finally(() => setLoading(false));
    }, []);

    async function executeAction(action, successMessage) {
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

            await loadTasks();

            setMessage(successMessage);

            return true;

        } catch (err) {
            setError(err.message);
            return false;

        } finally {
            setSaving(false);
        }
    }

    async function handleSave(formData) {

        const success = await executeAction(
            () => editingTask
                ? taskService.update(
                    editingTask.id,
                    formData
                )
                : taskService.create(formData),

            editingTask
                ? "Task updated successfully"
                : "Task created successfully"
        );

        if (success) {
            setShowForm(false);
            setEditingTask(null);
        }
    }

    function handleEdit(task) {
        setEditingTask(task);
        setShowForm(true);
    }

    async function handleDelete(id) {

        const confirmed = window.confirm(
            "Are you sure you want to delete this task?"
        );

        if (!confirmed) return;

        await executeAction(
            () => taskService.remove(id),
            "Task deleted successfully"
        );
    }

    async function handleToggle(task) {

        const newStatus =
            task.status === "COMPLETED"
                ? "PENDING"
                : "COMPLETED";

        await executeAction(
            () => taskService.updateStatus(
                task.id,
                newStatus
            ),
            "Task status updated"
        );
    }

    const completed = tasks.filter(
        task => task.status === "COMPLETED"
    ).length;

    const pending = tasks.filter(
        task => task.status === "PENDING"
    ).length;

    const highPriority = tasks.filter(
        task => task.priority === "HIGH"
    ).length;

    const filteredTasks = tasks.filter(task => {

        const keyword = search.toLowerCase();

        const matchesSearch =
            `${task.title} ${task.description || ""}`
                .toLowerCase()
                .includes(keyword);

        const matchesStatus =
            status === "ALL" ||
            task.status === status;

        const matchesPriority =
            priority === "ALL" ||
            task.priority === priority;

        return (
            matchesSearch &&
            matchesStatus &&
            matchesPriority
        );
    });

    return (
        <div>

            <header className="task-page-header">

                <div>
                    <h1>Task Manager</h1>

                    <p className="subtitle">
                        Manage and organize your daily tasks
                    </p>
                </div>

                <button
                    disabled={saving}
                    onClick={() => {
                        setEditingTask(null);
                        setShowForm(true);
                    }}
                >
                    <Plus size={18} />
                    New Task
                </button>

            </header>

            <div className="stats-grid">

                <StatCard
                    title="Total Tasks"
                    value={tasks.length}
                    icon={ListTodo}
                />

                <StatCard
                    title="Completed"
                    value={completed}
                    icon={CheckCircle}
                    color="#4ade80"
                />

                <StatCard
                    title="Pending"
                    value={pending}
                    icon={Clock}
                    color="#fb923c"
                />

                <StatCard
                    title="High Priority"
                    value={highPriority}
                    icon={AlertCircle}
                    color="#f87171"
                />

            </div>

            {error && (
                <p className="error">{error}</p>
            )}

            {message && (
                <p className="success">{message}</p>
            )}

            {showForm && (
                <TaskForm
                    key={editingTask?.id ?? "new"}
                    task={editingTask}
                    onSave={handleSave}
                    saving={saving}
                    onCancel={() => {
                        setShowForm(false);
                        setEditingTask(null);
                    }}
                />
            )}

            <TaskFilters
                search={search}
                setSearch={setSearch}
                status={status}
                setStatus={setStatus}
                priority={priority}
                setPriority={setPriority}
            />

            <p className="subtitle">
                Showing {filteredTasks.length} of{" "}
                {tasks.length} tasks
            </p>

            {loading ? (
                <p>Loading tasks...</p>
            ) : filteredTasks.length === 0 ? (
                <div className="card">
                    <p>No tasks found.</p>
                </div>
            ) : (
                <div className="task-list">

                    {filteredTasks.map(task => (
                        <TaskCard
                            key={task.id}
                            task={task}
                            busy={saving}
                            onEdit={handleEdit}
                            onDelete={handleDelete}
                            onToggle={handleToggle}
                        />
                    ))}

                </div>
            )}

        </div>
    );
}