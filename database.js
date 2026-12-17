const Database = require('better-sqlite3');

const db = new Database('studyflow.db');

db.prepare(`
    CREATE TABLE IF NOT EXISTS subjects (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL
    )
`).run();

db.prepare(`
    CREATE TABLE IF NOT EXISTS tasks (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        subject_id INTEGER,
        deadline TEXT,
        completed INTEGER DEFAULT 0,
        FOREIGN KEY (subject_id) REFERENCES subjects(id)
    )
`).run();

console.log("Database connected successfully!");

module.exports = db;