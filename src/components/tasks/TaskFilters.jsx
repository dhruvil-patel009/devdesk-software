
export default function TaskFilters({
    search,
    setSearch,
    status,
    setStatus,
    priority,
    setPriority
}) {
    return (
        <div className="card task-filters">

            <input
                placeholder="Search tasks..."
                value={search}
                onChange={event =>
                    setSearch(event.target.value)
                }
            />

            <select
                value={status}
                onChange={event =>
                    setStatus(event.target.value)
                }
            >
                <option value="ALL">All Status</option>
                <option value="PENDING">Pending</option>
                <option value="COMPLETED">Completed</option>
            </select>

            <select
                value={priority}
                onChange={event =>
                    setPriority(event.target.value)
                }
            >
                <option value="ALL">All Priorities</option>
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
            </select>

        </div>
    );
}