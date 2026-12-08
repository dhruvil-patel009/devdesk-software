import { useEffect, useState } from "react";

import appInfoService from
    "../../services/appInfoService";

export default function AboutApplication() {

    const [info, setInfo] = useState(null);
    const [error, setError] = useState("");

    useEffect(() => {

        appInfoService.getInfo()
            .then(setInfo)
            .catch(error => {
                setError(error.message);
            });

    }, []);

    if (error) {
        return <p className="info-error">{error}</p>;
    }

    if (!info) {
        return <p>Loading application information...</p>;
    }

    const details = [
        ["Application version", info.version],
        ["Electron version", info.electron],
        ["Node.js version", info.node],
        ["Chromium version", info.chrome],
        [
            "Platform",
            info.platform === "win32"
                ? "Windows"
                : info.platform
        ],
        ["Architecture", info.architecture],
        ["OS Version", info.osVersion],
        [
            "Environment",
            info.isPackaged
                ? "Production"
                : "Development"
        ]
    ];

    return (
        <section className="app-info-card">

            <h2>About Application</h2>

            <div className="app-info-header">

                <h1>DevDesk</h1>

                <p>
                    Your personal productivity workspace
                </p>

                <span className="app-version">
                    Version {info.version}
                </span>

            </div>

            <div className="app-info-list">

                {details.map(([label, value]) => (

                    <div
                        className="app-info-row"
                        key={label}
                    >
                        <span>{label}</span>
                        <strong>{value}</strong>
                    </div>

                ))}

            </div>

        </section>
    );
}
