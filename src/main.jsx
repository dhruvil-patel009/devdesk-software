
import React from "react";
import ReactDOM from "react-dom/client";

import App from "./App.jsx";
import "./App.css";

import {
    SettingsProvider
} from "./context/SettingsContext";

import ErrorBoundary from
    "./components/common/ErrorBoundary";

ReactDOM.createRoot(
    document.getElementById("root")
).render(
    <React.StrictMode>
        <ErrorBoundary>
            <SettingsProvider>
                <App />
            </SettingsProvider>
        </ErrorBoundary>
    </React.StrictMode>
);
