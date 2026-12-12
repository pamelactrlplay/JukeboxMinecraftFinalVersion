const { run, get } = require('../config/database');

const PUBLIC_COLUMNS = 'id, name, email, role, created_at';

const UserModel = {
    findByEmail(email) {
        // Inclui password_hash: uso exclusivo do login
        return get('SELECT * FROM users WHERE email = ?', [email]);
    },

    findById(id) {
        return get(`SELECT ${PUBLIC_COLUMNS} FROM users WHERE id = ?`, [id]);
    },

    async create({ name, email, passwordHash, role = 'user' }) {
        const { lastID } = await run(
            'INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)',
            [name, email, passwordHash, role]
        );
        return this.findById(lastID);
    },
};

module.exports = UserModel;
