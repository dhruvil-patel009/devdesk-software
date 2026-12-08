
export function formatFileSize(bytes) {

    if (bytes == null) return "—";

    const size = Number(bytes);

    if (!Number.isFinite(size) || size < 0) {
        return "—";
    }

    if (size === 0) return "0 Bytes";

    const units = [
        "Bytes",
        "KB",
        "MB",
        "GB",
        "TB"
    ];

    const index = Math.min(
        Math.max(
            Math.floor(Math.log(size) / Math.log(1024)),
            0
        ),
        units.length - 1
    );

    return (
        parseFloat(
            (size / Math.pow(1024, index)).toFixed(2)
        ) + " " + units[index]
    );
}

export function formatDate(value) {

    if (!value) return "—";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return "—";
    }

    return date.toLocaleString("en-IN");
}

export function getFileExtension(filename) {

    if (!filename) return "";

    const index = filename.lastIndexOf(".");

    if (index <= 0) return "";

    return filename.slice(index + 1).toLowerCase();
}

export function getFileType(filename, isDirectory) {

    if (isDirectory) return "Folder";

    const extension = getFileExtension(filename);

    return extension
        ? extension.toUpperCase() + " File"
        : "File";
}