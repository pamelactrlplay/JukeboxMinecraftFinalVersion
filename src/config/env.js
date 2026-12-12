const crypto = require('crypto');

// Carrega .env se existir (nativo do Node >= 20.12, sem dependência extra)
try {
    process.loadEnvFile();
} catch {
    /* sem .env: usa apenas variáveis do ambiente */
}

const isProduction = process.env.NODE_ENV === 'production';

let jwtSecret = process.env.JWT_SECRET;
if (!jwtSecret) {
    if (isProduction) {
        throw new Error('JWT_SECRET é obrigatório em produção.');
    }
    jwtSecret = crypto.randomBytes(48).toString('hex');
    console.warn('[aviso] JWT_SECRET não definido: usando segredo aleatório (logins expiram ao reiniciar).');
} else if (isProduction && jwtSecret.length < 32) {
    throw new Error('JWT_SECRET deve ter pelo menos 32 caracteres.');
}

const list = (value) =>
    (value || '')
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

module.exports = {
    isProduction,
    port: Number(process.env.PORT) || 3000,
    dbPath: process.env.DB_PATH || './jukebox.db',
    jwt: {
        secret: jwtSecret,
        expiresIn: process.env.JWT_EXPIRES_IN || '2h',
        issuer: 'minecraft-jukebox',
        audience: 'minecraft-jukebox-users',
    },
    adminEmail: (process.env.ADMIN_EMAIL || '').trim().toLowerCase(),
    allowedOrigins: list(process.env.ALLOWED_ORIGINS),
};
