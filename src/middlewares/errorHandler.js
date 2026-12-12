const config = require('../config/env');
const HttpError = require('../utils/httpError');

function notFound(req, res, next) {
    next(new HttpError(404, 'Rota não encontrada.'));
}

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
    // Erros do body-parser (JSON malformado, payload grande demais)
    if (err.type === 'entity.parse.failed') err = new HttpError(400, 'JSON inválido.');
    if (err.type === 'entity.too.large') err = new HttpError(413, 'Corpo da requisição grande demais.');

    if (err instanceof HttpError) {
        const body = { error: err.message };
        if (err.details) body.details = err.details;
        return res.status(err.status).json(body);
    }

    console.error(err);
    res.status(500).json({
        error: 'Erro interno do servidor.',
        ...(config.isProduction ? {} : { debug: err.message }),
    });
}

module.exports = { notFound, errorHandler };
