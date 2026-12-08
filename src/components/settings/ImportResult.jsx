import {
    CheckCircle2,
    Database,
    FileCheck,
    Copy
} from "lucide-react";

export default function ImportResult({ result }) {

    if (!result) return null;

    return (
        <div
            className="ie-result"
            role="status"
        >

            <div className="ie-result-header">

                <CheckCircle2 size={24} />

                <div>
                    <h3>Import Completed</h3>

                    <p>
                        {result.type === "tasks"
                            ? "Tasks"
                            : "Notes"} processed successfully
                    </p>
                </div>

            </div>

            <div className="ie-result-grid">

                <div className="ie-result-card">

                    <Database size={22} />

                    <h2>{result.total}</h2>

                    <span>Total Records</span>

                </div>

                <div className="ie-result-card ie-imported">

                    <FileCheck size={22} />

                    <h2>{result.inserted}</h2>

                    <span>Imported</span>

                </div>

                <div className="ie-result-card ie-skipped">

                    <Copy size={22} />

                    <h2>{result.skipped}</h2>

                    <span>Duplicates Skipped</span>

                </div>

            </div>

        </div>
    );
}
