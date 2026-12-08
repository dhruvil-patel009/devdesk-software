import { useState, useRef } from "react";

import {
    ArrowDownUp,
    Download,
    Upload,
    ListTodo,
    NotebookPen,
    Database,
    FileJson,
    FileSpreadsheet,
    CheckCircle2,
    AlertCircle,
    LoaderCircle
} from "lucide-react";

import importExportService from
    "../../services/importExportService";

import ImportPreviewModal from
    "./ImportPreviewModal";

import ImportResult from
    "./ImportResult";

import "./ImportExport.css";

export default function ImportExport() {

    const [loading, setLoading] = useState(false);

    const [message, setMessage] = useState("");

    const [error, setError] = useState("");

    const [preview, setPreview] = useState(null);

    const [result, setResult] = useState(null);

    const busyRef = useRef(false);

    async function runAction(action) {

        if (busyRef.current) return;

        busyRef.current = true;

        setLoading(true);
        setMessage("");
        setError("");

        try {

            await action();

        } catch (err) {

            setError(
                err.message || "Something went wrong"
            );

        } finally {

            busyRef.current = false;

            setLoading(false);

        }
    }

    function handleExport(type, format) {

        return runAction(async () => {

            let response;

            if (type === "tasks") {

                response =
                    await importExportService
                        .exportTasks(format);

            } else if (type === "notes") {

                response =
                    await importExportService
                        .exportNotes(format);

            } else {

                response =
                    await importExportService
                        .exportAllData();

            }

            if (response?.canceled) {

                setMessage("Export cancelled");

                return;
            }

            setMessage(
                response.message ||
                "Data exported successfully"
            );

        });
    }

    function handlePreview(type) {

        return runAction(async () => {

            setPreview(null);
            setResult(null);

            const response = type === "tasks"

                ? await importExportService
                    .previewImportTasks()

                : await importExportService
                    .previewImportNotes();

            if (response?.canceled) {

                setMessage("Import cancelled");

                return;
            }

            setPreview(response);

        });
    }

    function handleConfirmImport() {

        if (!preview) return;

        return runAction(async () => {

            const response = preview.type === "tasks"

                ? await importExportService
                    .importTasks(preview.records)

                : await importExportService
                    .importNotes(preview.records);

            setResult(response);

            setPreview(null);

            setMessage(
                response.message ||
                "Import completed successfully"
            );

        });
    }

    function handleClosePreview() {

        if (loading) return;

        setPreview(null);

        setMessage("Import cancelled");
    }

    return (
        <section className="ie-section">

            {/* Section Header */}

            <div className="ie-header">

                <div className="ie-header-icon">
                    <ArrowDownUp size={26} />
                </div>

                <div>
                    <h2>Import & Export</h2>

                    <p>
                        Manage and transfer your application data
                    </p>
                </div>

            </div>

            {/* Success / Information Message */}

            {message && (
                <div
                    className="ie-message"
                    role="status"
                >
                    <CheckCircle2 size={20} />

                    <span>{message}</span>
                </div>
            )}

            {/* Error Message */}

            {error && (
                <div
                    className="ie-error"
                    role="alert"
                >
                    <AlertCircle size={20} />

                    <span>{error}</span>
                </div>
            )}

            {/* Export Cards */}

            <div className="ie-export-grid">

                {/* Tasks Export */}

                <div className="ie-panel">

                    <ListTodo
                        size={30}
                        className="ie-feature-icon"
                    />

                    <h3>Export Tasks</h3>

                    <p>
                        Export your task records,
                        priorities and due dates.
                    </p>

                    <div className="ie-actions">

                        <button
                            className="ie-btn ie-primary"
                            disabled={loading}
                            onClick={() =>
                                handleExport("tasks", "json")
                            }
                        >
                            <FileJson size={17} />
                            Export JSON
                        </button>

                        <button
                            className="ie-btn ie-secondary"
                            disabled={loading}
                            onClick={() =>
                                handleExport("tasks", "csv")
                            }
                        >
                            <FileSpreadsheet size={17} />
                            Export CSV
                        </button>

                    </div>

                </div>

                {/* Notes Export */}

                <div className="ie-panel">

                    <NotebookPen
                        size={30}
                        className="ie-note-icon"
                    />

                    <h3>Export Notes</h3>

                    <p>
                        Export your saved notes,
                        categories and content.
                    </p>

                    <div className="ie-actions">

                        <button
                            className="ie-btn ie-primary"
                            disabled={loading}
                            onClick={() =>
                                handleExport("notes", "json")
                            }
                        >
                            <FileJson size={17} />
                            Export JSON
                        </button>

                        <button
                            className="ie-btn ie-secondary"
                            disabled={loading}
                            onClick={() =>
                                handleExport("notes", "csv")
                            }
                        >
                            <FileSpreadsheet size={17} />
                            Export CSV
                        </button>

                    </div>

                </div>

            </div>

            {/* Complete Export */}

            <div className="ie-panel">

                <div className="ie-panel-header">

                    <Database size={24} />

                    <h3>Export Complete Data</h3>

                </div>

                <p>
                    Export all tasks and notes into
                    a single JSON file.
                </p>

                <button
                    className="ie-btn ie-primary"
                    disabled={loading}
                    onClick={() =>
                        handleExport("all", "json")
                    }
                >
                    <Download size={17} />

                    Export All Data

                </button>

            </div>

            {/* Import Section */}

            <div className="ie-panel">

                <div className="ie-panel-header">

                    <Upload size={24} />

                    <h3>Import Data</h3>

                </div>

                <p>
                    Select a DevDesk JSON file,
                    preview records and confirm import.
                </p>

                <div className="ie-actions">

                    <button
                        className="ie-btn ie-primary"
                        disabled={loading}
                        onClick={() =>
                            handlePreview("tasks")
                        }
                    >
                        <Upload size={17} />

                        Import Tasks

                    </button>

                    <button
                        className="ie-btn ie-primary"
                        disabled={loading}
                        onClick={() =>
                            handlePreview("notes")
                        }
                    >
                        <Upload size={17} />

                        Import Notes

                    </button>

                </div>

                <p className="ie-muted">
                    Supported import format: JSON.
                    Maximum file size: 10 MB.
                </p>

            </div>

            {/* Import Result */}

            <ImportResult result={result} />

            {/* Loading Indicator */}

            {loading && (
                <div
                    className="ie-loading"
                    role="status"
                >
                    <LoaderCircle
                        size={20}
                        className="ie-spinner"
                    />

                    Processing your request...

                </div>
            )}

            {/* Preview Modal */}

            <ImportPreviewModal
                preview={preview}
                loading={loading}
                onClose={handleClosePreview}
                onConfirm={handleConfirmImport}
            />

        </section>
    );
}
