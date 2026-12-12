const bcrypt = require('bcryptjs');
const config = require('../config/env');
const UserModel = require('../models/userModel');
const HttpError = require('../utils/httpError');
const { signToken } = require('../utils/token');
const { setAuthCookie, clearAuthCookie } = require('../utils/cookies');

const BCRYPT_COST = 12;
// Hash falso usado quando o e-mail não existe, para o tempo de resposta não revelar contas
const DUMMY_HASH = bcrypt.hashSync('senha-inexistente', BCRYPT_COST);

const AuthController = {
    async register(req, res) {
        const { name, email, password } = req.body;

        if (await UserModel.findByEmail(email)) throw new HttpError(409, 'E-mail já cadastrado.');

        const passwordHash = await bcrypt.hash(password, BCRYPT_COST);
        const role = config.adminEmail && email === config.adminEmail ? 'admin' : 'user';

        let user;
        try {
            user = await UserModel.create({ name, email, passwordHash, role });
        } catch (err) {
            // Corrida entre dois cadastros simultâneos com o mesmo e-mail
            if (err.code === 'SQLITE_CONSTRAINT') throw new HttpError(409, 'E-mail já cadastrado.');
            throw err;
        }

        setAuthCookie(res, signToken(user));
        res.status(201).json({ user });
    },

    async login(req, res) {
        const { email, password } = req.body;

        const found = await UserModel.findByEmail(email);
        const valid = await bcrypt.compare(password, found ? found.password_hash : DUMMY_HASH);
        if (!found || !valid) throw new HttpError(401, 'E-mail ou senha incorretos.');

        const user = await UserModel.findById(found.id);
        setAuthCookie(res, signToken(user));
        res.json({ user });
    },

    logout(req, res) {
        clearAuthCookie(res);
        res.status(204).end();
    },

    me(req, res) {
        res.json({ user: req.user });
    },
};

module.exports = AuthController;
