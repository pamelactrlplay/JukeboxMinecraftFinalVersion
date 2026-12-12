const path = require('path');
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const swaggerUi = require('swagger-ui-express');

const config = require('./config/env');
const routes = require('./routes');
const swaggerSpec = require('./docs/swagger');
const originCheck = require('./middlewares/originCheck');
const { apiLimiter } = require('./middlewares/rateLimiters');
const { notFound, errorHandler } = require('./middlewares/errorHandler');

const app = express();

app.disable('x-powered-by');
// Railway/Heroku etc. ficam atrás de proxy: necessário para IP real (rate limit) e req.protocol
app.set('trust proxy', 1);

// Swagger UI precisa de estilos inline: CSP um pouco mais frouxa só nessa rota
app.get('/api-docs.json', (req, res) => res.json(swaggerSpec));
app.use(
    '/api-docs',
    helmet({
        contentSecurityPolicy: {
            directives: {
                defaultSrc: ["'self'"],
                scriptSrc: ["'self'"],
                styleSrc: ["'self'", "'unsafe-inline'"],
                imgSrc: ["'self'", 'data:'],
                upgradeInsecureRequests: config.isProduction ? [] : null,
            },
        },
    }),
    swaggerUi.serve,
    swaggerUi.setup(swaggerSpec, { customSiteTitle: 'Minecraft Jukebox API' })
);

app.use(
    helmet({
        contentSecurityPolicy: {
            directives: {
                defaultSrc: ["'self'"],
                scriptSrc: ["'self'"],
                styleSrc: ["'self'", 'https://fonts.googleapis.com'],
                fontSrc: ["'self'", 'https://fonts.gstatic.com'],
                imgSrc: ["'self'", 'data:'],
                // Os discos apontam para áudios hospedados em qualquer site https
                mediaSrc: ["'self'", 'https:'],
                connectSrc: ["'self'"],
                objectSrc: ["'none'"],
                frameAncestors: ["'none'"],
                upgradeInsecureRequests: config.isProduction ? [] : null,
            },
        },
    })
);

// CORS só é habilitado se houver origens extras configuradas (front em outro domínio)
if (config.allowedOrigins.length) {
    app.use(cors({ origin: config.allowedOrigins, credentials: true }));
}

app.use(express.json({ limit: '10kb' }));
app.use(cookieParser());

// API
app.use('/api', apiLimiter, originCheck, routes);
app.use('/api', notFound);

// Front-end (View): apenas a pasta public/
app.use(express.static(path.join(__dirname, '..', 'public')));

app.use(errorHandler);

module.exports = app;
