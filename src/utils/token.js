const jwt = require('jsonwebtoken');
const config = require('../config/env');

const OPTIONS = {
    algorithms: ['HS256'],
    issuer: config.jwt.issuer,
    audience: config.jwt.audience,
};

function signToken(user) {
    return jwt.sign({ role: user.role }, config.jwt.secret, {
        algorithm: 'HS256',
        expiresIn: config.jwt.expiresIn,
        issuer: config.jwt.issuer,
        audience: config.jwt.audience,
        subject: String(user.id),
    });
}

// Lança erro se o token for inválido ou estiver expirado
function verifyToken(token) {
    return jwt.verify(token, config.jwt.secret, OPTIONS);
}

module.exports = { signToken, verifyToken };
