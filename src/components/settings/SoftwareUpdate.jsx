import {
    useEffect,
    useState,
    useRef
} from "react";

import {
    RefreshCw,
    Download,
    CheckCircle2,
    AlertCircle,
    PackageCheck,
    RotateCw
} from "lucide-react";

import updateService from
    "../../services/updateService";

import "./SoftwareUpdate.css";

const INITIAL_STATE = {
    status: "idle",
    currentVersion: "—",
    latestVersion: null,
    progress: 0,
    message: "Check for software updates"
};

export default function SoftwareUpdate() {

    const [update, setUpdate] =
        useState(INITIAL_STATE);

    const [busy, setBusy] =
        useState(false);

    const [error, setError] =
        useState("");

    const busyRef = useRef(false);

    useEffect(() => {

        let active = true;
        let eventReceived = false;

        const unsubscribe =
            updateService.subscribe(data => {

                if (active) {

                    eventReceived = true;
                    setUpdate(data);
                }
            });

        updateService.getStatus()
            .then(data => {

                if (active && !eventReceived) {
                    setUpdate(data);
                }
            })
            .catch(err => {

                if (active) {
                    setError(err.message);
                }
            });

        return () => {

            active = false;
            unsubscribe?.();

        };

    }, []);

    async function runAction(action) {

        if (busyRef.current) return;

        busyRef.current = true;

        setBusy(true);
        setError("");

        try {

            await action();

        } catch (err) {

            setError(
                err.message ||
                "Update operation failed"
            );

        } finally {

            busyRef.current = false;
            setBusy(false);

        }
    }

    const processing =
        busy ||
        [
            "checking",
            "downloading",
            "installing"
        ].includes(update.status);

    const progress = Math.max(
        0,
        Math.min(100, update.progress || 0)
    );

    return (
        <section className="su-section">

            <div className="su-header">

                <div className="su-icon">
                    <RefreshCw size={25} />
                </div>

                <div>
                    <h2>Software Updates</h2>

                    <p>
                        Keep your DevDesk application
                        up to date
                    </p>
                </div>

            </div>

            <div className="su-versions">

                <div className="su-version">
                    <span>Current Version</span>

                    <strong>
                        {update.currentVersion}
                    </strong>
                </div>

                <div className="su-version">
                    <span>Latest Version</span>

                    <strong>
                        {update.latestVersion || "—"}
                    </strong>
                </div>

            </div>

            <div
                className={
                    `su-status ${update.status}`
                }
                role="status"
            >

                {update.status === "up-to-date" && (
                    <CheckCircle2 size={20} />
                )}

                {update.status === "available" && (
                    <PackageCheck size={20} />
                )}

                {update.status === "error" && (
                    <AlertCircle size={20} />
                )}

                <span>{update.message}</span>

            </div>

            {error && (
                <div
                    className="su-error"
                    role="alert"
                >
                    {error}
                </div>
            )}

            {update.status === "downloading" && (

                <div className="su-progress">

                    <div className="su-progress-label">

                        <span>Downloading update</span>

                        <strong>
                            {Math.round(progress)}%
                        </strong>

                    </div>

                    <progress
                        value={progress}
                        max={100}
                        aria-label="Update download progress"
                    />

                </div>

            )}

            <div className="su-actions">

                {update.status === "available" ? (

                    <button
                        type="button"
                        disabled={processing}
                        onClick={() =>
                            runAction(
                                updateService.download
                            )
                        }
                    >

                        <Download size={17} />

                        Download Update

                    </button>

                ) : update.status === "downloaded" ? (

                    <button
                        type="button"
                        disabled={processing}
                        onClick={() => {

                            const confirmed =
                                window.confirm(
                                    "Save your work before installing. DevDesk will restart. Continue?"
                                );

                            if (confirmed) {

                                runAction(
                                    updateService.install
                                );

                            }
                        }}
                    >

                        <RotateCw size={17} />

                        Install & Restart

                    </button>

                ) : (

                    <button
                        type="button"
                        disabled={processing}
                        onClick={() =>
                            runAction(
                                updateService.check
                            )
                        }
                    >

                        <RefreshCw
                            size={17}
                            className={
                                processing
                                    ? "su-spin"
                                    : ""
                            }
                        />

                        {update.status === "checking"
                            ? "Checking..."
                            : update.status === "downloading"
                            ? "Downloading..."
                            : update.status === "installing"
                            ? "Installing..."
                            : "Check for Updates"}

                    </button>

                )}

            </div>

            <p className="su-footer">

                Updates are downloaded only after
                your confirmation.

            </p>

        </section>
    );
}
