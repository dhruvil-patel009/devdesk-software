
import {
    LayoutDashboard,
    ListTodo,
    NotebookPen,
    FolderOpen,
    Settings
} from "lucide-react";

const menuItems = [
    {
        id: "dashboard",
        label: "Dashboard",
        icon: LayoutDashboard
    },
    {
        id: "tasks",
        label: "Task Manager",
        icon: ListTodo
    },
    {
        id: "notes",
        label: "Notes",
        icon: NotebookPen
    },
    {
        id: "files",
        label: "File Manager",
        icon: FolderOpen
    },
    {
        id: "settings",
        label: "Settings",
        icon: Settings
    }
];

export default function Sidebar({
    activePage,
    setActivePage
}) {
    return (
        <aside className="sidebar">

            <h2 className="logo">DevDesk</h2>

            <p className="menu-label">
                WORKSPACE
            </p>

            <nav>
                {menuItems.map(item => {
                    const Icon = item.icon;

                    return (
                        <button
                            key={item.id}
                            className={
                                activePage === item.id
                                    ? "nav-item active"
                                    : "nav-item"
                            }
                            onClick={() =>
                                setActivePage(item.id)
                            }
                        >
                            <Icon size={19} />
                            <span>{item.label}</span>
                        </button>
                    );
                })}
            </nav>

            <div className="sidebar-footer">
                Version 2.0.0
            </div>

        </aside>
    );
}
