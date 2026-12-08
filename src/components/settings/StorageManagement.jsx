import { useEffect, useState } from "react";

import appInfoService from
    "../../services/appInfoService";

function formatBytes(bytes) {

    if (!bytes) return "0 B";

    const units = ["B", "KB", "MB", "GB"];

    const index = Math.min(
        Math.floor(Math.log(bytes) / Math.log(1024)),
        units.length - 1
    );

    return (
        (bytes / Math.pow(1024, index))
            .toFixed(2) +
        " " +
        units[index]
    );
}

export default function StorageManagement() {

    const [storage, setStorage] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    async function loadStorage() {

        setLoading(true);
        setError("");

        try {

            const result =
                await appInfoService.getStorage();

            setStorage(result);

        } catch (error) {

            setError(error.message);

        } finally {

            setLoading(false);
        }
    }

    useEffect(() => {
        loadStorage();
    }, []);

    async function openFolder() {

        setError("");

        try {

            await appInfoService.openDatabaseFolder();

        } catch (error) {

            setError(error.message);
        }
    }

    return (
        <section className="app-info-card">

            <h2>Storage Management</h2>

            {error && (
                <p className="info-error">{error}</p>
            )}

            {loading && <p>Loading storage...</p>}

            {storage && (
                <>
                    <div className="storage-grid">

                        <div className="storage-stat">
                            <span>Database Size</span>
                            <h2>
                                {formatBytes(
                                    storage.databaseSize
                                )}
                            </h2>
                        </div>

                        <div className="storage-stat">
                            <span>Database Engine</span>
                            <h2>
                                {storage.databaseType}
                            </h2>
                        </div>

                    </div>

                    <p>
                        Database Status:{" "}
                        {storage.databaseExists
                            ? "Available"
                            : "Not Found"}
                    </p>

                    <label>Database Location</label>

                    <div className="storage-path">
                        {storage.databasePath}
                    </div>

                    <label>Application Data Folder</label>

                    <div className="storage-path">
                        {storage.userDataPath}
                    </div>

                    <div className="storage-actions">

                        <button onClick={openFolder}>
                            Open Database Folder
                        </button>

                        <button
                            onClick={loadStorage}
                            disabled={loading}
                        >
                            Refresh
                        </button>

                    </div>
                </>
            )}

        </section>
    );
}
