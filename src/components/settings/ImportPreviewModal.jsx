import { useEffect, useRef } from "react";

import {
    X,
    Upload,
    AlertTriangle,
    FileJson
} from "lucide-react";

export default function ImportPreviewModal({
    preview,
    loading,
    onClose,
    onConfirm
}) {
    const dialogRef = useRef(null);

    useEffect(() => {
        const dialog = dialogRef.current;

        if (preview && dialog && !dialog.open) {
            dialog.showModal();
        }

        if (!preview && dialog?.open) {
            dialog.close();
        }
    }, [preview]);

    if (!preview) return null;

    const isTasks = preview.type === "tasks";
    const records = preview.records ?? [];
    const visibleRecords = records.slice(0, 100);

    return (
        <dialog
            ref={dialogRef}
            className="ie-modal"
            onCancel={(event) => {
                event.preventDefault();

                if (!loading) {
                    onClose();
                }
            }}
        >
            <div className="ie-modal-header">

                <div>
                    <h2>Import Preview</h2>
                    <p>Review records before importing</p>
                </div>

                <button
                    type="button"
                    className="ie-close-btn"
                    onClick={onClose}
                    disabled={loading}
                    aria-label="Close preview"
                >
                    <X size={22} />
                </button>

            </div>

            <div className="ie-modal-body">

                <div className="ie-preview-summary">

                    <FileJson size={30} />

                    <div>
                        <strong>
                            {isTasks ? "Tasks" : "Notes"}
                        </strong>

                        <p>
                            {records.length} records found
                        </p>
                    </div>

                </div>

                <div className="ie-warning">
                    <AlertTriangle size={20} />

                    <span>
                        Existing data will not be deleted.
                        Matching records will be skipped.
                    </span>
                </div>

                <div className="ie-table-wrapper">

                    <table className="ie-preview-table">

                        <thead>
                            <tr>
                                <th>#</th>
                                <th>Title</th>

                                {isTasks ? (
                                    <>
                                        <th>Status</th>
                                        <th>Priority</th>
                                        <th>Due Date</th>
                                    </>
                                ) : (
                                    <>
                                        <th>Category</th>
                                        <th>Pinned</th>
                                    </>
                                )}
                            </tr>
                        </thead>

                        <tbody>

                            {visibleRecords.map((record, index) => (

                                <tr key={index}>

                                    <td>{index + 1}</td>

                                    <td>{record.title}</td>

                                    {isTasks ? (
                                        <>
                                            <td>
                                                <span className={
                                                    `ie-tag ${record.status.toLowerCase()}`
                                                }>
                                                    {record.status}
                                                </span>
                                            </td>

                                            <td>
                                                <span className={
                                                    `ie-tag ${record.priority.toLowerCase()}`
                                                }>
                                                    {record.priority}
                                                </span>
                                            </td>

                                            <td>
                                                {record.due_date || "-"}
                                            </td>
                                        </>
                                    ) : (
                                        <>
                                            <td>{record.category}</td>

                                            <td>
                                                {record.is_pinned
                                                    ? "Yes"
                                                    : "No"}
                                            </td>
                                        </>
                                    )}

                                </tr>

                            ))}

                        </tbody>

                    </table>

                </div>

                {records.length > 100 && (
                    <p className="ie-muted">
                        Showing first 100 of {records.length}
                        {" "}records. All records will be
                        processed on confirmation.
                    </p>
                )}

                {records.length === 0 && (
                    <p>No records available to import.</p>
                )}

            </div>

            <div className="ie-modal-footer">

                <button
                    type="button"
                    className="ie-btn ie-secondary"
                    onClick={onClose}
                    disabled={loading}
                >
                    Cancel
                </button>

                <button
                    type="button"
                    className="ie-btn ie-primary"
                    onClick={onConfirm}
                    disabled={
                        loading || records.length === 0
                    }
                >
                    <Upload size={17} />

                    {loading
                        ? "Importing..."
                        : `Confirm Import (${records.length})`}
                </button>

            </div>

        </dialog>
    );
}
