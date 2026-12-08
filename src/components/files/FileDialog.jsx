
import { useState } from "react";
import { X } from "lucide-react";

export default function FileDialog({
    type,
    item,
    onConfirm,
    onCancel,
    loading
}) {

    const [name, setName] = useState(
        type === "rename" ? item?.name || "" : ""
    );

    const [error, setError] = useState("");

    const titles = {
        create: "Create New Folder",
        rename: "Rename Item",
        delete: "Delete Item"
    };

    async function handleSubmit(event) {

        event.preventDefault();

        if (loading) return;

        setError("");

        if (type === "delete") {

            await onConfirm();
            return;

        }

        const value = name.trim();

        if (!value) {

            setError("Name is required");
            return;

        }

        if (
            /[<>:"/\\|?*\x00-\x1F]/.test(value) ||
            value === "." ||
            value === ".." ||
            value.endsWith(".") ||
            /^(CON|PRN|AUX|NUL|COM[1-9]|LPT[1-9])(\.|$)/i.test(value)
        ) {

            setError("Invalid file or folder name");
            return;

        }

        await onConfirm(value);
    }

    return (
        <div className="file-modal-overlay">

            <form
                className="file-modal"
                onSubmit={handleSubmit}
                role="dialog"
                aria-modal="true"
                aria-labelledby="file-dialog-title"
            >

                <div className="file-modal-header">

                    <h2 id="file-dialog-title">
                        {titles[type]}
                    </h2>

                    <button
                        type="button"
                        className="secondary-btn"
                        onClick={onCancel}
                        disabled={loading}
                        aria-label="Close"
                    >
                        <X size={18} />
                    </button>

                </div>

                {type === "delete" ? (

                    <p>
                        Move "{item?.name}" to the
                        Recycle Bin?
                    </p>

                ) : (

                    <input
                        autoFocus
                        value={name}
                        onChange={event =>
                            setName(event.target.value)
                        }
                        placeholder="Enter name"
                        disabled={loading}
                        required
                    />

                )}

                {error && (
                    <p className="error">{error}</p>
                )}

                <div className="file-modal-actions">

                    <button
                        type="button"
                        className="secondary-btn"
                        onClick={onCancel}
                        disabled={loading}
                    >
                        Cancel
                    </button>

                    <button
                        type="submit"
                        disabled={loading}
                        className={
                            type === "delete"
                                ? "delete-btn"
                                : ""
                        }
                    >
                        {loading
                            ? "Processing..."
                            : type === "create"
                                ? "Create Folder"
                                : type === "rename"
                                    ? "Rename"
                                    : "Delete"}
                    </button>

                </div>

            </form>

        </div>
    );
}