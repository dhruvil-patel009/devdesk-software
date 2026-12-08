
const { DatabaseSync } = require("node:sqlite");
const { app } = require("electron");
const path = require("node:path");
const {
    validateId,
    validateTask,
    validateNote,
    validateStatus,
    validatePinned,
    validateImportRecords
} = require("./validation-service");
const { logger } = require("./logger-service");

let db;

function initializeDatabase() {
    const dbPath = path.join(
        app.getPath("userData"),
        "devdesk.db"
    );

    db = new DatabaseSync(dbPath);

    db.exec(`
        CREATE TABLE IF NOT EXISTS tasks (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL,
            description TEXT DEFAULT '',
            status TEXT NOT NULL DEFAULT 'PENDING'
                CHECK(status IN ('PENDING', 'COMPLETED')),
            created_at TEXT DEFAULT CURRENT_TIMESTAMP
        )
    `);

    migrateDatabase();

    db.exec(`
    CREATE TABLE IF NOT EXISTS notes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        content TEXT DEFAULT '',
        category TEXT NOT NULL DEFAULT 'Personal',
        is_pinned INTEGER NOT NULL DEFAULT 0
            CHECK(is_pinned IN (0, 1)),
        created_at TEXT DEFAULT CURRENT_TIMESTAMP,
        updated_at TEXT DEFAULT CURRENT_TIMESTAMP
    )
`);

    console.log("Notes table initialized");

    console.log("Database connected successfully");
    console.log("Database Path:", dbPath);
}

function migrateDatabase() {
    const columns = db.prepare(
        "PRAGMA table_info(tasks)"
    ).all();

    const names = columns.map(col => col.name);

    db.exec("BEGIN");

    try {
        if (!names.includes("priority")) {
            db.exec(`
                ALTER TABLE tasks
                ADD COLUMN priority TEXT NOT NULL
                DEFAULT 'MEDIUM'
                CHECK(priority IN ('LOW', 'MEDIUM', 'HIGH'))
            `);
        }

        if (!names.includes("due_date")) {
            db.exec(`
                ALTER TABLE tasks
                ADD COLUMN due_date TEXT
            `);
        }

        if (!names.includes("updated_at")) {
            db.exec(`
                ALTER TABLE tasks
                ADD COLUMN updated_at TEXT
            `);
        }

        db.exec("COMMIT");

        console.log("Database migration completed");

    } catch (error) {
        db.exec("ROLLBACK");
        throw error;
    }
}

function addTask(data) {
    data = validateTask(data);

    const result = db.prepare(`
        INSERT INTO tasks (
            title,
            description,
            priority,
            due_date
        )
        VALUES (?, ?, ?, ?)
    `).run(
        data.title,
        data.description,
        data.priority,
        data.due_date
    );

    logger.info(
        "Task created successfully",
        "TASKS"
    );

    return {
        success: true,
        id: Number(result.lastInsertRowid)
    };
}

function getTasks() {
    return db.prepare(`
        SELECT * FROM tasks
        ORDER BY id DESC
    `).all();
}

function editTask(data) {
    const id = validateId(data?.id);
    data = validateTask(data);

    const result = db.prepare(`
        UPDATE tasks
        SET title = ?,
            description = ?,
            priority = ?,
            due_date = ?,
            updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
    `).run(
        data.title,
        data.description,
        data.priority,
        data.due_date,
        id
    );

    if (result.changes > 0) {
        logger.info(
            "Task updated successfully",
            "TASKS"
        );
    }

    return {
        success: result.changes > 0
    };
}

function updateTask(id, status) {
    id = validateId(id);
    status = validateStatus(status);

    const result = db.prepare(`
        UPDATE tasks
        SET status = ?,
            updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
    `).run(status, id);

    if (result.changes > 0) {
        logger.info(
            "Task status updated",
            "TASKS"
        );
    }

    return {
        success: result.changes > 0
    };
}

function deleteTask(id) {
    id = validateId(id);

    const result = db.prepare(`
        DELETE FROM tasks
        WHERE id = ?
    `).run(id);

    if (result.changes > 0) {
        logger.info(
            "Task deleted",
            "TASKS"
        );
    }

    return {
        success: result.changes > 0
    };
}

function getDatabase() {
    return db;
}

function closeDatabase() {
    if (db) {
        db.close();
        db = null;
    }
}


function addNote(data) {
    data = validateNote(data);

    const result = db.prepare(`
        INSERT INTO notes (
            title, content, category
        )
        VALUES (?, ?, ?)
    `).run(
        data.title,
        data.content,
        data.category
    );

    logger.info(
        "Note created successfully",
        "NOTES"
    );

    return {
        success: true,
        id: Number(result.lastInsertRowid)
    };
}

function getNotes() {
    return db.prepare(`
        SELECT * FROM notes
        ORDER BY is_pinned DESC,
                 updated_at DESC,
                 id DESC
    `).all();
}

function editNote(data) {
    const id = validateId(data?.id);
    data = validateNote(data);

    const result = db.prepare(`
        UPDATE notes
        SET title = ?,
            content = ?,
            category = ?,
            updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
    `).run(
        data.title,
        data.content,
        data.category,
        id
    );

    if (result.changes > 0) {
        logger.info(
            "Note updated successfully",
            "NOTES"
        );
    }

    return {
        success: result.changes > 0
    };
}

function pinNote(id, pinned) {
    id = validateId(id);
    pinned = validatePinned(pinned);

    const result = db.prepare(`
        UPDATE notes
        SET is_pinned = ?
        WHERE id = ?
    `).run(pinned, id);

    return {
        success: result.changes > 0
    };
}

function deleteNote(id) {
    id = validateId(id);

    const result = db.prepare(`
        DELETE FROM notes
        WHERE id = ?
    `).run(id);

    if (result.changes > 0) {
        logger.info(
            "Note deleted",
            "NOTES"
        );
    }

    return {
        success: result.changes > 0
    };
}

function isDuplicateTask(task) {
    const existing = db.prepare(`
        SELECT id FROM tasks
        WHERE title = ?
        AND description = ?
        AND priority = ?
        AND status = ?
        AND due_date IS ?
    `).get(
        task.title,
        task.description,
        task.priority,
        task.status,
        task.due_date ?? null
    );

    return Boolean(existing);
}

function importTasks(records) {
    records = validateImportRecords(
        records,
        "tasks"
    );

    const insertStmt = db.prepare(`
        INSERT INTO tasks (
            title,
            description,
            status,
            priority,
            due_date
        )
        VALUES (?, ?, ?, ?, ?)
    `);

    let inserted = 0;
    let skipped = 0;

    db.exec("BEGIN");

    try {
        for (const task of records) {
            if (isDuplicateTask(task)) {
                skipped += 1;
                continue;
            }

            insertStmt.run(
                task.title,
                task.description,
                task.status,
                task.priority,
                task.due_date ?? null
            );

            inserted += 1;
        }

        db.exec("COMMIT");

        logger.info(
            "Task import completed",
            "TASKS"
        );

        return {
            success: true,
            inserted,
            skipped
        };
    } catch (error) {
        db.exec("ROLLBACK");
        throw error;
    }
}

function isDuplicateNote(note) {
    const existing = db.prepare(`
        SELECT id FROM notes
        WHERE title = ?
        AND content = ?
        AND category = ?
    `).get(
        note.title,
        note.content,
        note.category
    );

    return Boolean(existing);
}

function importNotes(records) {
    records = validateImportRecords(
        records,
        "notes"
    );

    const insertStmt = db.prepare(`
        INSERT INTO notes (
            title,
            content,
            category,
            is_pinned
        )
        VALUES (?, ?, ?, ?)
    `);

    let inserted = 0;
    let skipped = 0;

    db.exec("BEGIN");

    try {
        for (const note of records) {
            if (isDuplicateNote(note)) {
                skipped += 1;
                continue;
            }

            insertStmt.run(
                note.title,
                note.content,
                note.category,
                note.is_pinned === 1 ? 1 : 0
            );

            inserted += 1;
        }

        db.exec("COMMIT");

        logger.info(
            "Note import completed",
            "NOTES"
        );

        return {
            success: true,
            inserted,
            skipped
        };
    } catch (error) {
        db.exec("ROLLBACK");
        throw error;
    }
}


module.exports = {
    initializeDatabase,
    addTask,
    getTasks,
    editTask,
    updateTask,
    deleteTask,
    getDatabase,
    closeDatabase,

    // Notes Manager
    addNote,
    getNotes,
    editNote,
    pinNote,
    deleteNote,

    // Import / Export
    importTasks,
    importNotes,
    isDuplicateTask,
    isDuplicateNote
};
