import {
    useState,
    useEffect,
    useMemo,
    useCallback
} from "react";

import {
    Terminal,
    Search,
    RefreshCw,
    Download,
    Trash2,
    FolderOpen,
    AlertCircle,
    Info,
    AlertTriangle,
    FileText
} from "lucide-react";

import logService from
    "../../services/logService";

import "./LogViewer.css";

const LEVELS = [
    "ALL",
    "DEBUG",
    "INFO",
    "WARN",
    "ERROR",
    "FATAL"
];

const INITIAL_STATS = {
    total: 0,
    debug: 0,
    info: 0,
    warn: 0,
    error: 0,
    fatal: 0
};

export default function LogViewer() {

    const [logs, setLogs] = useState([]);

    const [stats, setStats] =
        useState(INITIAL_STATS);

    const [level, setLevel] =
        useState("ALL");

    const [search, setSearch] =
        useState("");

    const [loading, setLoading] =
        useState(true);

    const [message, setMessage] =
        useState("");

    const [error, setError] =
        useState("");

    const loadLogs = useCallback(async () => {

        setLoading(true);
        setError("");

        try {

            const result =
                await logService.getLogs();

            setLogs(result.logs ?? []);

            setStats(
                result.stats ?? INITIAL_STATS
            );

        } catch (err) {

            setError(
                err.message || "Unable to load logs"
            );

        } finally {

            setLoading(false);

        }

    }, []);

    useEffect(() => {

        loadLogs();

    }, [loadLogs]);

    const filteredLogs = useMemo(() => {

        const query =
            search.trim().toLowerCase();

        return logs.filter(log => {

            const matchesLevel =
                level === "ALL" ||
                log.level === level;

            const searchable = [
                log.message,
                log.module,
                log.level,
                log.timestamp
            ]
                .join(" ")
                .toLowerCase();

            return (
                matchesLevel &&
                searchable.includes(query)
            );

        });

    }, [logs, level, search]);

    async function runAction(action) {

        if (loading) return;

        setLoading(true);
        setMessage("");
        setError("");

        try {

            const result = await action();

            if (result?.canceled) {
                setMessage("Operation cancelled");
                return;
            }

            setMessage(
                result?.message ||
                "Operation completed"
            );

            await loadLogs();

        } catch (err) {

            setError(
                err.message ||
                "Something went wrong"
            );

        } finally {

            setLoading(false);

        }
    }

    const cards = [
        {
            label: "Total Logs",
            value: stats.total,
            icon: FileText,
            color: "total"
        },
        {
            label: "Information",
            value: stats.info,
            icon: Info,
            color: "info"
        },
        {
            label: "Warnings",
            value: stats.warn,
            icon: AlertTriangle,
            color: "warn"
        },
        {
            label: "Errors",
            value: stats.error + stats.fatal,
            icon: AlertCircle,
            color: "error"
        }
    ];

    return (
        <section className="lv-section">

            <div className="lv-header">

                <div className="lv-header-icon">
                    <Terminal size={26} />
                </div>

                <div>
                    <h2>Application Logs</h2>

                    <p>
                        Monitor and troubleshoot DevDesk
                    </p>
                </div>

            </div>

            {/* Statistics */}

            <div className="lv-stats">

                {cards.map(card => {

                    const Icon = card.icon;

                    return (
                        <div
                            key={card.label}
                            className={
                                `lv-stat ${card.color}`
                            }
                        >
                            <Icon size={22} />

                            <h2>{card.value}</h2>

                            <span>{card.label}</span>
                        </div>
                    );
                })}

            </div>

            {message && (
                <div
                    className="lv-message"
                    role="status"
                >
                    {message}
                </div>
            )}

            {error && (
                <div
                    className="lv-error"
                    role="alert"
                >
                    {error}
                </div>
            )}

            {/* Search and Filters */}

            <div className="lv-toolbar">

                <div className="lv-search">

                    <Search size={18} />

                    <input
                        type="search"
                        aria-label="Search logs"
                        placeholder="Search logs..."
                        value={search}
                        onChange={event =>
                            setSearch(event.target.value)
                        }
                    />

                </div>

                <select
                    className="lv-select"
                    aria-label="Filter log level"
                    value={level}
                    onChange={event =>
                        setLevel(event.target.value)
                    }
                >
                    {LEVELS.map(item => (
                        <option
                            key={item}
                            value={item}
                        >
                            {item === "ALL"
                                ? "All Levels"
                                : item}
                        </option>
                    ))}
                </select>

            </div>

            {/* Action Buttons */}

            <div className="lv-actions">

                <button
                    type="button"
                    disabled={loading}
                    onClick={loadLogs}
                >
                    <RefreshCw
                        size={16}
                        className={
                            loading ? "lv-spin" : ""
                        }
                    />
                    Refresh
                </button>

                <button
                    type="button"
                    disabled={loading}
                    onClick={() =>
                        runAction(
                            logService.openLogsFolder
                        )
                    }
                >
                    <FolderOpen size={16} />
                    Open Folder
                </button>

                <button
                    type="button"
                    disabled={loading}
                    onClick={() =>
                        runAction(
                            logService.exportLogs
                        )
                    }
                >
                    <Download size={16} />
                    Export Logs
                </button>

                <button
                    type="button"
                    className="lv-danger"
                    disabled={loading}
                    onClick={() =>
                        runAction(
                            logService.clearLogs
                        )
                    }
                >
                    <Trash2 size={16} />
                    Clear Logs
                </button>

            </div>

            {/* Log Records */}

            <div className="lv-console">

                {loading && (
                    <p className="lv-empty">
                        Loading application logs...
                    </p>
                )}

                {!loading &&
                    filteredLogs.length === 0 && (
                        <p className="lv-empty">
                            No matching logs found
                        </p>
                    )
                }

                {!loading &&
                    filteredLogs.map((log, index) => (

                        <div
                            className="lv-log-row"
                            key={index}
                        >

                            <div className="lv-log-meta">

                                <span>
                                    {new Date(
                                        log.timestamp
                                    ).toLocaleString()}
                                </span>

                                <span className={
                                    `lv-badge ${log.level.toLowerCase()}`
                                }>
                                    {log.level}
                                </span>

                                <span>
                                    [{log.module}]
                                </span>

                            </div>

                            <div className="lv-log-message">

                                {log.message}

                            </div>

                        </div>

                    ))
                }

            </div>

            <div className="lv-footer">

                Showing {filteredLogs.length} of
                {" "}{logs.length} loaded records.

                {stats.total > logs.length &&
                    ` ${stats.total} total retained logs.`}

            </div>

        </section>
    );
}
