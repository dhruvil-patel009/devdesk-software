const path = require("node:path");

const LIMITS = Object.freeze({
    TITLE: 200,
    DESCRIPTION: 10000,
    NOTE_CONTENT: 100000,
    CATEGORY: 100,
    FILE_NAME: 255,
    IMPORT_RECORDS: 10000
});

function validateObject(value) {
    if (
        !value ||
        typeof value !== "object" ||
        Array.isArray(value)
    ) {
        throw new Error("Invalid data object");
    }

    return value;
}

function validateId(id) {
    if (
        !Number.isSafeInteger(id) ||
        id <= 0
    ) {
        throw new Error("Invalid record ID");
    }

    return id;
}

function validateText(
    value,
    field,
    maxLength,
    required = false
) {
    if (value == null && !required) {
        return "";
    }

    if (typeof value !== "string") {
        throw new Error(`${field} must be text`);
    }

    const text = value.trim();

    if (required && !text) {
        throw new Error(`${field} is required`);
    }

    if (text.length > maxLength) {
        throw new Error(
            `${field} exceeds ${maxLength} characters`
        );
    }

    if (text.includes("\0")) {
        throw new Error(`${field} contains invalid characters`);
    }

    return text;
}

function validateStatus(status) {
    const allowed = [
        "PENDING",
        "COMPLETED"
    ];

    if (!allowed.includes(status)) {
        throw new Error("Invalid task status");
    }

    return status;
}

function validatePriority(priority) {
    const allowed = [
        "LOW",
        "MEDIUM",
        "HIGH"
    ];

    if (!allowed.includes(priority)) {
        throw new Error("Invalid task priority");
    }

    return priority;
}

function validateDate(value) {
    if (
        value === null ||
        value === undefined ||
        value === ""
    ) {
        return null;
    }

    if (
        typeof value !== "string" ||
        !/^\d{4}-\d{2}-\d{2}$/.test(value)
    ) {
        throw new Error(
            "Date must use YYYY-MM-DD format"
        );
    }

    const date = new Date(
        `${value}T00:00:00.000Z`
    );

    if (
        Number.isNaN(date.getTime()) ||
        date.toISOString().slice(0, 10) !== value
    ) {
        throw new Error("Invalid date");
    }

    return value;
}

function validateTask(data) {
    validateObject(data);

    return {
        title: validateText(
            data.title,
            "Task title",
            LIMITS.TITLE,
            true
        ),

        description: validateText(
            data.description,
            "Description",
            LIMITS.DESCRIPTION
        ),

        priority: validatePriority(
            data.priority ?? "MEDIUM"
        ),

        status: validateStatus(
            data.status ?? "PENDING"
        ),

        due_date: validateDate(
            data.due_date
        )
    };
}

function validatePinned(value) {
    if (value === true || value === 1) {
        return 1;
    }

    if (value === false || value === 0) {
        return 0;
    }

    throw new Error("Invalid pinned status");
}

function validateNote(data) {
    validateObject(data);

    return {
        title: validateText(
            data.title,
            "Note title",
            LIMITS.TITLE,
            true
        ),

        content: validateText(
            data.content,
            "Note content",
            LIMITS.NOTE_CONTENT
        ),

        category: validateText(
            data.category ?? "Personal",
            "Category",
            LIMITS.CATEGORY,
            true
        ),

        is_pinned: validatePinned(
            data.is_pinned ?? 0
        )
    };
}

function validateFileName(name) {
    if (
        typeof name !== "string" ||
        !name.trim()
    ) {
        throw new Error("File name is required");
    }

    if (name.length > LIMITS.FILE_NAME) {
        throw new Error("File name is too long");
    }

    if (
        /[<>:"/\\|?*\x00-\x1F]/.test(name)
    ) {
        throw new Error(
            "File name contains invalid characters"
        );
    }

    if (
        name === "." ||
        name === ".." ||
        /[. ]$/.test(name)
    ) {
        throw new Error("Invalid file name");
    }

    const reserved =
        /^(CON|PRN|AUX|NUL|CONIN\$|CONOUT\$|COM[1-9¹²³]|LPT[1-9¹²³])(?:\.|$)/i;

    if (reserved.test(name)) {
        throw new Error("Reserved Windows file name");
    }

    return name;
}

function validateFilePath(filePath) {
    if (
        typeof filePath !== "string" ||
        !filePath.trim() ||
        filePath.includes("\0")
    ) {
        throw new Error("Invalid file path");
    }

    if (!path.isAbsolute(filePath)) {
        throw new Error(
            "Absolute file path is required"
        );
    }

    // Reject Windows device namespace paths
    if (
        process.platform === "win32" &&
        /^\\\\[?.]\\/.test(filePath)
    ) {
        throw new Error("Device paths are not allowed");
    }

    return path.resolve(filePath);
}

function validateImportRecords(records, type) {
    if (!["tasks", "notes"].includes(type)) {
        throw new Error("Invalid import type");
    }

    if (!Array.isArray(records)) {
        throw new Error("Invalid import records");
    }

    if (records.length > LIMITS.IMPORT_RECORDS) {
        throw new Error("Too many import records");
    }

    const validator = type === "tasks"
        ? validateTask
        : validateNote;

    return records.map((record, index) => {
        try {
            return validator(record);
        } catch (error) {
            throw new Error(
                `Record ${index + 1}: ${error.message}`
            );
        }
    });
}

module.exports = {
    LIMITS,
    validateObject,
    validateId,
    validateText,
    validateStatus,
    validatePriority,
    validateDate,
    validateTask,
    validatePinned,
    validateNote,
    validateFileName,
    validateFilePath,
    validateImportRecords
};
