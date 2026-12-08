
import {
    Folder,
    File,
    ExternalLink,
    Pencil,
    Copy,
    Trash2
} from "lucide-react";

import {
    formatFileSize,
    formatDate,
    getFileType
} from "../../utils/fileUtils";

export default function FileRow({
    item,
    onOpen,
    onRename,
    onCopy,
    onDelete,
    loading
}) {

    const isFolder = item.isDirectory;

    return (
        <tr>

            <td>
                <div
                    className="file-name"
                    onDoubleClick={() => {
                        if (!loading) onOpen(item);
                    }}
                >
                    {isFolder
                        ? <Folder size={20} color="#fbbf24" />
                        : <File size={20} color="#94a3b8" />
                    }

                    <span>{item.name}</span>
                </div>
            </td>

            <td>
                {getFileType(item.name, isFolder)}
            </td>

            <td>
                {isFolder
                    ? "—"
                    : formatFileSize(item.size)}
            </td>

            <td>
                {formatDate(item.modified)}
            </td>

            <td>
                <div className="file-row-actions">

                    <button
                        disabled={loading}
                        onClick={() => onOpen(item)}
                        title="Open"
                    >
                        <ExternalLink size={15} />
                        Open
                    </button>

                    <button
                        disabled={loading}
                        onClick={() => onRename(item)}
                        title="Rename"
                    >
                        <Pencil size={15} />
                        Rename
                    </button>

                    <button
                        disabled={loading}
                        onClick={() => onCopy(item)}
                        title="Copy"
                    >
                        <Copy size={15} />
                        Copy
                    </button>

                    <button
                        disabled={loading}
                        className="delete-btn"
                        onClick={() => onDelete(item)}
                        title="Delete"
                    >
                        <Trash2 size={15} />
                        Delete
                    </button>

                </div>
            </td>

        </tr>
    );
}
