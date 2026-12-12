const sqlite3 = require('sqlite3').verbose();
const { dbPath } = require('./env');

const db = new sqlite3.Database(dbPath);

// Versões com Promise dos métodos callback do sqlite3
const run = (sql, params = []) =>
    new Promise((resolve, reject) => {
        db.run(sql, params, function (err) {
            if (err) return reject(err);
            resolve({ lastID: this.lastID, changes: this.changes });
        });
    });

const get = (sql, params = []) =>
    new Promise((resolve, reject) => {
        db.get(sql, params, (err, row) => (err ? reject(err) : resolve(row)));
    });

const all = (sql, params = []) =>
    new Promise((resolve, reject) => {
        db.all(sql, params, (err, rows) => (err ? reject(err) : resolve(rows)));
    });

const DEFAULT_TRACKS = [
    ['C418 - Sweden', 'Minecraft', 'https://actions.google.com/sounds/v1/ambiences/rain_heavy.ogg'],
    ['C418 - Wet Hands', 'Minecraft', 'https://actions.google.com/sounds/v1/weather/wind_gusts.ogg'],
];

// Cria tabelas, migra bancos antigos e popula os discos padrão
async function init() {
    await run('PRAGMA foreign_keys = ON');

    await run(`CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT NOT NULL UNIQUE,
        password_hash TEXT NOT NULL,
        role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    )`);

    await run(`CREATE TABLE IF NOT EXISTS tracks (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        author TEXT NOT NULL,
        src TEXT NOT NULL,
        user_id INTEGER REFERENCES users(id) ON DELETE SET NULL
    )`);

    // Migração: bancos criados antes da autenticação não têm user_id
    const columns = await all('PRAGMA table_info(tracks)');
    if (!columns.some((c) => c.name === 'user_id')) {
        await run('ALTER TABLE tracks ADD COLUMN user_id INTEGER REFERENCES users(id) ON DELETE SET NULL');
    }

    const { count } = await get('SELECT COUNT(*) AS count FROM tracks');
    if (count === 0) {
        for (const track of DEFAULT_TRACKS) {
            await run('INSERT INTO tracks (title, author, src) VALUES (?, ?, ?)', track);
        }
    }
}

module.exports = { db, run, get, all, init };
