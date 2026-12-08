import { useState } from "react";

import {
    Minus,
    Square,
    X
} from "lucide-react";

import logo from "../../assets/logo.svg";

import "./TitleBar.css";

export default function TitleBar() {

    const [error, setError] = useState("");

    async function handleAction(method) {

        try {

            setError("");

            const action =
                window.desktopAPI?.[method];

            if (typeof action !== "function") {
                throw new Error(
                    "Window control unavailable"
                );
            }

            await action();

        } catch {

            setError(
                "Window control failed"
            );
        }
    }

    return (
        <header className="dd-titlebar">

            <div className="dd-titlebar-brand">

                <img
                    src={logo}
                    alt="DevDesk"
                />

                <span>DevDesk</span>

                <small>v2.0.0</small>

            </div>

            {error && (
                <span
                    className="dd-titlebar-error"
                    role="alert"
                >
                    {error}
                </span>
            )}

            <div className="dd-window-controls">

                <button
                    type="button"
                    aria-label="Minimize window"
                    title="Minimize"
                    onClick={() =>
                        handleAction(
                            "minimizeWindow"
                        )
                    }
                >
                    <Minus size={16} />
                </button>

                <button
                    type="button"
                    aria-label="Maximize or restore window"
                    title="Maximize / Restore"
                    onClick={() =>
                        handleAction(
                            "toggleMaximizeWindow"
                        )
                    }
                >
                    <Square size={13} />
                </button>

                <button
                    type="button"
                    className="dd-window-close"
                    aria-label="Close window"
                    title="Close"
                    onClick={() =>
                        handleAction(
                            "closeWindow"
                        )
                    }
                >
                    <X size={17} />
                </button>

            </div>

        </header>
    );
}
