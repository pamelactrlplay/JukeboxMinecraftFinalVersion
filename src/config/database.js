const { createClient } = require('@libsql/client');

// Se existir TURSO_DATABASE_URL, conecta na nuvem; caso contrário, usa arquivo local para testes
const client = createClient({
  url: process.env.TURSO_DATABASE_URL || 'file:./jukebox.db',
  authToken: process.env.TURSO_AUTH_TOKEN,
});

// Wrapper compatível com chamadas estilo sqlite3 (Promises e Callbacks)
const db = {
  async run(sql, params = [], callback) {
    try {
      const result = await client.execute({ sql, args: params });
      const info = {
        lastID: Number(result.lastInsertRowid || 0),
        changes: result.rowsAffected,
      };
      if (callback) callback.call(info, null);
      return info;
    } catch (err) {
      if (callback) return callback(err);
      throw err;
    }
  },

  async get(sql, params = [], callback) {
    try {
      const result = await client.execute({ sql, args: params });
      const row = result.rows[0] || undefined;
      if (callback) callback(null, row);
      return row;
    } catch (err) {
      if (callback) return callback(err);
      throw err;
    }
  },

  async all(sql, params = [], callback) {
    try {
      const result = await client.execute({ sql, args: params });
      if (callback) callback(null, result.rows);
      return result.rows;
    } catch (err) {
      if (callback) return callback(err);
      throw err;
    }
  },

  async exec(sql, callback) {
    try {
      await client.executeMultiple(sql);
      if (callback) callback(null);
    } catch (err) {
      if (callback) return callback(err);
      throw err;
    }
  },
};

module.exports = db;
