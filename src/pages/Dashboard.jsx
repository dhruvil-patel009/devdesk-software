
import { useEffect, useState } from "react";

import {
    ListTodo,
    CheckCircle,
    Clock,
    NotebookPen,
    FolderOpen,
    RefreshCw
} from "lucide-react";

import StatCard from "../components/common/StatCard";

export default function Dashboard({ setActivePage }) {

    const [tasks, setTasks] = useState([]);
    const [notes, setNotes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    async function loadDashboard() {
        try {
            setLoading(true);
            setError("");

            const api = window.desktopAPI;

            if (!api) {
                throw new Error(
                    "Electron bridge not connected"
                );
            }

            const [taskData, noteData] =
                await Promise.all([
                    api.getTasks(),
                    api.getNotes()
                ]);

            if (
                !Array.isArray(taskData) ||
                !Array.isArray(noteData)
            ) {
                throw new Error(
                    "Unexpected database response format"
                );
            }

            setTasks(taskData);
            setNotes(noteData);

        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadDashboard();
    }, []);

    const completed = tasks.filter(
        task => task.status === "COMPLETED"
    ).length;

    const pending = tasks.filter(
        task => task.status === "PENDING"
    ).length;

    const percentage = tasks.length
        ? Math.round(
            completed / tasks.length * 100
        )
        : 0;

    if (loading) {
        return <p>Loading dashboard...</p>;
    }

    if (error) {
        return (
            <div className="card">
                <h2>Dashboard Error</h2>

                <p className="error">{error}</p>

                <button onClick={loadDashboard}>
                    Retry
                </button>
            </div>
        );
    }

    return (
        <div>

            <header className="page-header">
                <h1>Welcome to DevDesk</h1>

                <p className="subtitle">
                    Your personal productivity workspace
                </p>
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
                    title="Pending Tasks"
                    value={pending}
                    icon={Clock}
                    color="#fb923c"
                />

                <StatCard
                    title="Total Notes"
                    value={notes.length}
                    icon={NotebookPen}
                    color="#fbbf24"
                />

            </div>

            <div className="card">

                <h2>Task Completion</h2>

                <p>{percentage}% Completed</p>

                <div className="progress-track">
                    <div
                        className="progress-fill"
                        style={{
                            width: `${percentage}%`
                        }}
                    />
                </div>

            </div>

            <div className="card">

                <h2>Quick Actions</h2>

                <div className="quick-actions">

                    <button onClick={() =>
                        setActivePage("tasks")
                    }>
                        <ListTodo size={18} />
                        View Tasks
                    </button>

                    <button onClick={() =>
                        setActivePage("notes")
                    }>
                        <NotebookPen size={18} />
                        View Notes
                    </button>

                    <button onClick={() =>
                        setActivePage("files")
                    }>
                        <FolderOpen size={18} />
                        Browse Files
                    </button>

                    <button onClick={loadDashboard}>
                        <RefreshCw size={18} />
                        Refresh
                    </button>

                </div>

            </div>

            <p className="success">
                Electron Bridge Connected
            </p>

        </div>
    );
}