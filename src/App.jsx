
import { useState } from "react";

import TitleBar from "./components/layout/TitleBar";
import Sidebar from "./components/layout/Sidebar";
import Dashboard from "./pages/Dashboard";
import TaskManager from "./pages/TaskManager";
import NotesManager from "./pages/NotesManager";
import FileManager from "./pages/FileManager";
import Settings from "./pages/Settings";

export default function App() {

    const [activePage, setActivePage] =
        useState("dashboard");

    function renderPage() {

        switch (activePage) {

            case "dashboard":
                return (
                    <Dashboard
                        setActivePage={setActivePage}
                    />
                );

            case "tasks":
                return <TaskManager />;

            case "notes":
                return <NotesManager />;

            case "files":
                return <FileManager />;

            case "settings":
                return <Settings />;

            default:
                return <h1>Page not found</h1>;
        }
    }

    return (
        <div className="desktop-shell">

            <TitleBar />

            <div className="desktop-content">

                <div className="app-layout">

                    <Sidebar
                        activePage={activePage}
                        setActivePage={setActivePage}
                    />

                    <main className="main-content">

                        {renderPage()}

                    </main>

                </div>

            </div>

        </div>
    );
}