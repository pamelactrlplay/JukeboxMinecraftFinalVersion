const HttpError = require('../utils/httpError');

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const str = (v) => (typeof v === 'string' ? v.trim() : '');

function fail(errors) {
    throw new HttpError(400, 'Dados inválidos.', errors);
}

function validateRegister(req, res, next) {
    const body = req.body ?? {};
    const name = str(body.name);
    const email = str(body.email).toLowerCase();
    const password = typeof body.password === 'string' ? body.password : '';
    const errors = {};

    if (name.length < 2 || name.length > 30) errors.name = 'Nome deve ter entre 2 e 30 caracteres.';
    if (!EMAIL_RE.test(email) || email.length > 254) errors.email = 'E-mail inválido.';
    // bcrypt só considera os primeiros 72 bytes
    if (password.length < 8 || Buffer.byteLength(password) > 72) {
        errors.password = 'Senha deve ter entre 8 e 72 caracteres.';
    }

    if (Object.keys(errors).length) fail(errors);
    req.body = { name, email, password };
    next();
}

function validateLogin(req, res, next) {
    const body = req.body ?? {};
    const email = str(body.email).toLowerCase();
    const password = typeof body.password === 'string' ? body.password : '';

    if (!email || !password) fail({ credentials: 'Informe e-mail e senha.' });
    req.body = { email, password };
    next();
}

function validateTrack(req, res, next) {
    const body = req.body ?? {};
    const title = str(body.title);
    const author = str(body.author);
    const src = str(body.src);
    const errors = {};

    if (!title || title.length > 100) errors.title = 'Título é obrigatório (máx. 100 caracteres).';
    if (!author || author.length > 100) errors.author = 'Autor é obrigatório (máx. 100 caracteres).';

    try {
        const url = new URL(src);
        if (!['http:', 'https:'].includes(url.protocol) || src.length > 2048) throw new Error();
    } catch {
        errors.src = 'Link do áudio deve ser uma URL http(s) válida.';
    }

    if (Object.keys(errors).length) fail(errors);
    req.body = { title, author, src };
    next();
}

function validateIdParam(req, res, next) {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) throw new HttpError(400, 'ID inválido.');
    req.params.id = id;
    next();
}

module.exports = { validateRegister, validateLogin, validateTrack, validateIdParam };
