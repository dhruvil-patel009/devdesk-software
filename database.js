
const { DatabaseSync } = require("node:sqlite");
const { app } = require("electron");
const path = require("node:path");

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
        data.id
    );

    return {
        success: result.changes > 0
    };
}

function updateTask(id, status) {
    const result = db.prepare(`
        UPDATE tasks
        SET status = ?,
            updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
    `).run(status, id);

    return {
        success: result.changes > 0
    };
}

function deleteTask(id) {
    const result = db.prepare(`
        DELETE FROM tasks
        WHERE id = ?
    `).run(id);

    return {
        success: result.changes > 0
    };
}

function closeDatabase() {
    if (db) {
        db.close();
        db = null;
    }
}


function addNote(data) {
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
        data.id
    );

    return {
        success: result.changes > 0
    };
}

function pinNote(id, pinned) {
    const result = db.prepare(`
        UPDATE notes
        SET is_pinned = ?
        WHERE id = ?
    `).run(pinned ? 1 : 0, id);

    return {
        success: result.changes > 0
    };
}

function deleteNote(id) {
    const result = db.prepare(`
        DELETE FROM notes
        WHERE id = ?
    `).run(id);

    return {
        success: result.changes > 0
    };
}


module.exports = {
    initializeDatabase,
    addTask,
    getTasks,
    editTask,
    updateTask,
    deleteTask,
    closeDatabase,

    // Notes Manager
    addNote,
    getNotes,
    editNote,
    pinNote,
    deleteNote
};
