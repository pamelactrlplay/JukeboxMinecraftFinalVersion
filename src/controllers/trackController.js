const TrackModel = require('../models/trackModel');
const HttpError = require('../utils/httpError');

// Só o dono do disco ou um admin pode alterar/remover
function assertCanModify(user, track) {
    if (user.role !== 'admin' && track.user_id !== user.id) {
        throw new HttpError(403, 'Você não tem permissão para alterar este disco.');
    }
}

async function findOrFail(id) {
    const track = await TrackModel.findById(id);
    if (!track) throw new HttpError(404, 'Disco não encontrado.');
    return track;
}

const TrackController = {
    async list(req, res) {
        res.json(await TrackModel.findAll());
    },

    async get(req, res) {
        res.json(await findOrFail(req.params.id));
    },

    async create(req, res) {
        const track = await TrackModel.create({ ...req.body, userId: req.user.id });
        res.status(201).json(track);
    },

    async update(req, res) {
        const track = await findOrFail(req.params.id);
        assertCanModify(req.user, track);
        res.json(await TrackModel.update(track.id, req.body));
    },

    async remove(req, res) {
        const track = await findOrFail(req.params.id);
        assertCanModify(req.user, track);
        await TrackModel.remove(track.id);
        res.status(204).end();
    },
};

module.exports = TrackController;
