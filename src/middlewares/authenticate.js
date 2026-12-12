const { COOKIE_NAME, clearAuthCookie } = require('../utils/cookies');
const { verifyToken } = require('../utils/token');
const UserModel = require('../models/userModel');
const HttpError = require('../utils/httpError');

// Exige login: lê o JWT do cookie httpOnly e carrega o usuário em req.user
async function authenticate(req, res, next) {
    const token = req.cookies?.[COOKIE_NAME];
    if (!token) throw new HttpError(401, 'Autenticação necessária.');

    let payload;
    try {
        payload = verifyToken(token);
    } catch {
        clearAuthCookie(res);
        throw new HttpError(401, 'Sessão inválida ou expirada.');
    }

    // Busca no banco para refletir usuário removido ou mudança de papel
    const user = await UserModel.findById(Number(payload.sub));
    if (!user) {
        clearAuthCookie(res);
        throw new HttpError(401, 'Sessão inválida ou expirada.');
    }

    req.user = user;
    next();
}

module.exports = authenticate;
