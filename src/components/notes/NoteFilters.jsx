
export default function NoteFilters({
    search,
    setSearch,
    category,
    setCategory,
    categories,
    pinnedOnly,
    setPinnedOnly
}) {
    return (
        <div className="card task-filters">

            <input
                placeholder="Search notes..."
                value={search}
                onChange={e =>
                    setSearch(e.target.value)
                }
            />

            <select
                value={category}
                onChange={e =>
                    setCategory(e.target.value)
                }
            >
                <option value="ALL">
                    All Categories
                </option>

                {categories.map(item => (
                    <option key={item} value={item}>
                        {item}
                    </option>
                ))}
            </select>

            <button
                type="button"
                className={
                    pinnedOnly ? "" : "secondary-btn"
                }
                onClick={() =>
                    setPinnedOnly(!pinnedOnly)
                }
            >
                {pinnedOnly
                    ? "Showing Pinned"
                    : "Pinned Only"}
            </button>

        </div>
    );
}
