const config = require('../config/env');
const HttpError = require('../utils/httpError');

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

// Defesa extra contra CSRF (além do SameSite=Strict): em requisições que alteram
// dados, se o navegador enviou o header Origin, ele precisa ser o nosso próprio site.
function originCheck(req, res, next) {
    if (SAFE_METHODS.has(req.method)) return next();

    const origin = req.get('origin');
    if (!origin) return next(); // clientes não-navegador (curl, Swagger same-origin sem Origin etc.)

    const selfOrigin = `${req.protocol}://${req.get('host')}`;
    if (origin === selfOrigin || config.allowedOrigins.includes(origin)) return next();

    throw new HttpError(403, 'Origem não permitida.');
}

module.exports = originCheck;
