import { useEffect, useState } from "react";

import {
    Database,
    Download,
    Upload,
    FolderOpen,
    RefreshCw
} from "lucide-react";

import backupService from "../../services/backupService";
import "./BackupRestore.css";

export default function BackupRestore() {
    const [info, setInfo] = useState(null);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    async function loadInfo() {
        try {
            const result =
                await backupService.getBackupInfo();

            setInfo(result);
        } catch (err) {
            setError(err.message);
        }
    }

    useEffect(() => {
        loadInfo();
    }, []);

    async function runAction(action) {
        setLoading(true);
        setMessage("");
        setError("");

        try {
            await action();
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }

    function handleCreateBackup() {
        return runAction(async () => {
            const result =
                await backupService.createBackup();

            setMessage(result.message);

            await loadInfo();
        });
    }

    function handleOpenFolder() {
        return runAction(async () => {
            await backupService.openBackupFolder();
        });
    }

    function handleRestore() {
        return runAction(async () => {
            const result =
                await backupService.restoreBackup();

            if (result?.canceled) {
                setMessage("Restore canceled");
            }
        });
    }

    function formatSize(bytes) {
        return `${(bytes / 1024).toFixed(2)} KB`;
    }

    function formatDate(date) {
        return new Date(date).toLocaleString();
    }

    return (
        <section className="backup-section">
            <h2>Backup & Restore</h2>

            <p className="backup-subtitle">
                Protect and recover your application data
            </p>

            {message && (
                <p className="backup-success">
                    {message}
                </p>
            )}

            {error && (
                <p className="backup-error">
                    {error}
                </p>
            )}

            <div className="backup-stats">
                <div className="backup-stat">
                    <Database size={22} />

                    <p>Total Backups</p>

                    <h2>
                        {info?.totalBackups ?? 0}
                    </h2>
                </div>

                <div className="backup-stat">
                    <p>Last Backup</p>

                    <h3>
                        {info?.lastBackup
                            ? formatDate(
                                info.lastBackup.createdAt
                            )
                            : "No backup yet"}
                    </h3>
                </div>
            </div>

            <div className="backup-panel">
                <h3>Database Backup</h3>

                <p>
                    Create a copy of your tasks and notes.
                </p>

                <div className="backup-actions">
                    <button
                        disabled={loading}
                        onClick={handleCreateBackup}
                    >
                        <Download size={16} />
                        Create Backup
                    </button>

                    <button
                        disabled={loading}
                        onClick={handleOpenFolder}
                    >
                        <FolderOpen size={16} />
                        Open Backup Folder
                    </button>

                    <button
                        disabled={loading}
                        onClick={() => runAction(loadInfo)}
                    >
                        <RefreshCw size={16} />
                        Refresh
                    </button>
                </div>
            </div>

            <div className="backup-panel">
                <h3>Restore Database</h3>

                <p>
                    Restore data from an existing backup.
                </p>

                <p className="backup-warning">
                    Current data will be replaced.
                    A safety backup is created first.
                </p>

                <button
                    disabled={loading}
                    onClick={handleRestore}
                >
                    <Upload size={16} />
                    Restore Backup
                </button>
            </div>

            <div className="backup-panel">
                <h3>Backup History</h3>

                {!info?.backups?.length && (
                    <p>No backups available.</p>
                )}

                {info?.backups?.map(file => (
                    <div
                        className="backup-history-item"
                        key={file.path}
                    >
                        <Database size={18} />

                        <div>
                            <strong>{file.name}</strong>

                            <p>
                                {formatSize(file.size)}
                                {" · "}
                                {formatDate(file.createdAt)}
                            </p>
                        </div>
                    </div>
                ))}
            </div>

            {loading && <p>Processing...</p>}
        </section>
    );
}
