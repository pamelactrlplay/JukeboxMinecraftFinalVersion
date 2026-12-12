const { run, get, all } = require('../config/database');

const TrackModel = {
    findAll() {
        return all('SELECT id, title, author, src, user_id FROM tracks ORDER BY id');
    },

    findById(id) {
        return get('SELECT id, title, author, src, user_id FROM tracks WHERE id = ?', [id]);
    },

    async create({ title, author, src, userId }) {
        const { lastID } = await run(
            'INSERT INTO tracks (title, author, src, user_id) VALUES (?, ?, ?, ?)',
            [title, author, src, userId]
        );
        return this.findById(lastID);
    },

    async update(id, { title, author, src }) {
        await run('UPDATE tracks SET title = ?, author = ?, src = ? WHERE id = ?', [title, author, src, id]);
        return this.findById(id);
    },

    async remove(id) {
        const { changes } = await run('DELETE FROM tracks WHERE id = ?', [id]);
        return changes > 0;
    },
};

module.exports = TrackModel;
