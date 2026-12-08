
const { dialog } = require("electron");
const fs = require("node:fs/promises");
const {
    validateImportRecords
} = require("./validation-service");

// Convert records into CSV
function convertToCSV(records) {
    if (!records.length) return "";

    const headers = Object.keys(records[0]);

    const escapeValue = (value) => {
        let text = String(value ?? "");

        // Prevent spreadsheet formula injection
        if (/^\s*[=+\-@]/.test(text)) {
            text = "'" + text;
        }

        return `"${text.replace(/"/g, '""')}"`;
    };

    const rows = records.map((record) =>
        headers.map((header) =>
            escapeValue(record[header])
        ).join(",")
    );

    return [
        headers.map(escapeValue).join(","),
        ...rows
    ].join("\r\n");
}

// Export JSON or CSV file
async function exportData(records, type, format) {
    try {
        if (!["tasks", "notes", "all"].includes(type)) {
            throw new Error("Invalid export type");
        }

        if (!["json", "csv"].includes(format)) {
            throw new Error("Invalid export format");
        }

        if (format === "csv" && !Array.isArray(records)) {
            throw new Error("CSV requires a list of records");
        }

        const date = new Date()
            .toISOString()
            .split("T")[0];

        const result = await dialog.showSaveDialog({
            title: `Export ${type}`,
            defaultPath: `devdesk-${type}-${date}.${format}`,
            filters: [
                {
                    name: format.toUpperCase(),
                    extensions: [format]
                }
            ]
        });

        if (result.canceled || !result.filePath) {
            return {
                success: false,
                canceled: true,
                message: "Export cancelled"
            };
        }

        let content;

        if (format === "json") {
            content = JSON.stringify({
                application: "DevDesk",
                version: "2.0.0",
                type,
                exportedAt: new Date().toISOString(),
                data: records
            }, null, 4);
        } else {
            content = "\uFEFF" + convertToCSV(records);
        }

        await fs.writeFile(
            result.filePath,
            content,
            "utf8"
        );

        return {
            success: true,
            message: "Data exported successfully",
            filePath: result.filePath
        };

    } catch (error) {
        return {
            success: false,
            message: error.message
        };
    }
}

function validateRecords(records, type) {
    return validateImportRecords(
        records,
        type
    );
}

async function importData(type) {
    try {
        if (!["tasks", "notes"].includes(type)) {
            throw new Error("Invalid import type");
        }

        const result = await dialog.showOpenDialog({
            title: `Import ${type}`,
            properties: ["openFile"],
            filters: [
                {
                    name: "JSON Files",
                    extensions: ["json"]
                }
            ]
        });

        if (result.canceled || !result.filePaths.length) {
            return {
                success: false,
                canceled: true,
                message: "Import cancelled"
            };
        }

        const filePath = result.filePaths[0];

        const stats = await fs.stat(filePath);

        if (stats.size > 10 * 1024 * 1024) {
            throw new Error("File size exceeds 10 MB");
        }

        const content = await fs.readFile(filePath, "utf8");

        const parsed = JSON.parse(
            content.replace(/^\uFEFF/, "")
        );

        if (parsed?.application !== "DevDesk") {
            throw new Error("Invalid DevDesk JSON file");
        }

        if (parsed.type !== type && parsed.type !== "all") {
            throw new Error("Incorrect import file type");
        }

        const records = parsed.type === "all"
            ? parsed.data?.[type]
            : parsed.data;

        const validated = validateRecords(records, type);

        return {
            success: true,
            type,
            total: validated.length,
            records: validated,
            message: "File validated successfully"
        };

    } catch (error) {
        return {
            success: false,
            message: error.message
        };
    }
}

function commitImport(type, records) {
    try {
        if (!["tasks", "notes"].includes(type)) {
            throw new Error("Invalid import type");
        }

        // Validate again before database insert
        const validated = validateRecords(records, type);

        const database = require("./database");

        const result = type === "tasks"
            ? database.importTasks(validated)
            : database.importNotes(validated);

        return {
            success: true,
            type,
            total: validated.length,
            inserted: result.inserted,
            skipped: result.skipped,
            message: "Import completed successfully"
        };

    } catch (error) {
        return {
            success: false,
            message: error.message
        };
    }
}

module.exports = {
    exportData,
    convertToCSV,
    importData,
    validateRecords,
    commitImport
};