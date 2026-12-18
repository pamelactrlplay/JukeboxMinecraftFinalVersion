const { createClient } = require('@libsql/client');

const client = createClient({
  url: process.env.TURSO_DATABASE_URL || 'file:./jukebox.db',
  authToken: process.env.TURSO_AUTH_TOKEN,
});

async function run(sql, params = []) {
  const result = await client.execute({ sql, args: params });
  return {
    lastID: Number(result.lastInsertRowid || 0),
    changes: result.rowsAffected,
  };
}

async function get(sql, params = []) {
  const result = await client.execute({ sql, args: params });
  return result.rows[0] || undefined;
}

async function all(sql, params = []) {
  const result = await client.execute({ sql, args: params });
  return result.rows;
}

async function exec(sql) {
  await client.executeMultiple(sql);
}

async function init() {
  await exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT DEFAULT 'user',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS tracks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      author TEXT,
      src TEXT NOT NULL,
      user_id INTEGER,
      FOREIGN KEY (user_id) REFERENCES users(id)
    );
  `);
}

module.exports = { run, get, all, exec, init };
