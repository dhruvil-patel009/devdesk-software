
import { FolderOpen } from "lucide-react";
import FileRow from "./FileRow";

export default function FileTable({
    items = [],
    currentPath,
    loading,
    onOpen,
    onRename,
    onCopy,
    onDelete
}) {

    if (loading) {
        return (
            <div className="card file-empty">
                <p>Loading files...</p>
            </div>
        );
    }

    if (!currentPath || items.length === 0) {

        return (
            <div className="card file-empty">

                <FolderOpen size={48} />

                <h2>
                    {currentPath
                        ? "No items found"
                        : "No folder selected"}
                </h2>

                <p className="subtitle">
                    {currentPath
                        ? "This folder is empty or no items match."
                        : "Select a folder to browse files."}
                </p>

            </div>
        );
    }

    return (
        <div className="card file-table-container">

            <table className="file-table">

                <thead>
                    <tr>
                        <th>Name</th>
                        <th>Type</th>
                        <th>Size</th>
                        <th>Modified</th>
                        <th>Actions</th>
                    </tr>
                </thead>

                <tbody>

                    {items.map(item => (

                        <FileRow
                            key={item.path}
                            item={item}
                            loading={loading}
                            onOpen={onOpen}
                            onRename={onRename}
                            onCopy={onCopy}
                            onDelete={onDelete}
                        />

                    ))}

                </tbody>

            </table>

        </div>
    );
}
