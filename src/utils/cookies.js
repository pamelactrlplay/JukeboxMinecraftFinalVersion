const config = require('../config/env');

// Em produção usa o prefixo __Host-: o navegador só aceita se for Secure, Path=/ e sem Domain
const COOKIE_NAME = config.isProduction ? '__Host-token' : 'token';

// Converte "2h", "15m", "7d" ou segundos em milissegundos (mesma duração do JWT)
function toMs(value) {
    if (/^\d+$/.test(String(value))) return Number(value) * 1000;
    const match = /^(\d+)\s*([smhd])$/.exec(String(value));
    if (!match) return 2 * 60 * 60 * 1000;
    const unit = { s: 1000, m: 60_000, h: 3_600_000, d: 86_400_000 }[match[2]];
    return Number(match[1]) * unit;
}

const baseOptions = {
    httpOnly: true, // inacessível ao JavaScript (mitiga roubo via XSS)
    secure: config.isProduction, // só trafega em HTTPS
    sameSite: 'strict', // não é enviado em requisições vindas de outros sites (mitiga CSRF)
    path: '/',
};

function setAuthCookie(res, token) {
    res.cookie(COOKIE_NAME, token, { ...baseOptions, maxAge: toMs(config.jwt.expiresIn) });
}

function clearAuthCookie(res) {
    res.clearCookie(COOKIE_NAME, baseOptions);
}

module.exports = { COOKIE_NAME, setAuthCookie, clearAuthCookie };
