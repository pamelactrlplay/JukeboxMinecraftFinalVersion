const rateLimit = require('express-rate-limit');

const common = {
    standardHeaders: 'draft-8',
    legacyHeaders: false,
};

// Limite geral da API
const apiLimiter = rateLimit({
    ...common,
    windowMs: 15 * 60 * 1000,
    limit: 300,
    message: { error: 'Muitas requisições. Tente novamente mais tarde.' },
});

// Limite rígido para login/cadastro (freia força bruta)
const authLimiter = rateLimit({
    ...common,
    windowMs: 15 * 60 * 1000,
    limit: 10,
    message: { error: 'Muitas tentativas. Aguarde alguns minutos.' },
});

module.exports = { apiLimiter, authLimiter };
