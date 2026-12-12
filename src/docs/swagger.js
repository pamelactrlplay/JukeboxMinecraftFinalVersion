const { COOKIE_NAME } = require('../utils/cookies');

const error = (description) => ({
    description,
    content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } },
});

const idParam = {
    name: 'id',
    in: 'path',
    required: true,
    schema: { type: 'integer', minimum: 1 },
    description: 'ID do disco',
};

const trackBody = {
    required: true,
    content: { 'application/json': { schema: { $ref: '#/components/schemas/TrackInput' } } },
};

const secured = [{ cookieAuth: [] }];

module.exports = {
    openapi: '3.0.3',
    info: {
        title: 'Minecraft Jukebox API',
        version: '2.0.0',
        description:
            'API REST da Jukebox. A autenticação usa **JWT em cookie httpOnly**: faça `POST /api/auth/login` ' +
            '(ou `/register`) aqui mesmo no Swagger e o navegador passa a enviar o cookie automaticamente ' +
            'nas próximas chamadas ("Try it out"). Não é preciso colar token.',
    },
    servers: [{ url: '/' }],
    tags: [
        { name: 'Auth', description: 'Cadastro, login e sessão' },
        { name: 'Tracks', description: 'Discos (músicas). Leitura pública; escrita exige login.' },
    ],
    paths: {
        '/api/auth/register': {
            post: {
                tags: ['Auth'],
                summary: 'Cria uma conta e já inicia a sessão',
                requestBody: {
                    required: true,
                    content: { 'application/json': { schema: { $ref: '#/components/schemas/RegisterInput' } } },
                },
                responses: {
                    201: {
                        description: 'Conta criada. Cookie de sessão definido (Set-Cookie).',
                        content: { 'application/json': { schema: { $ref: '#/components/schemas/AuthResponse' } } },
                    },
                    400: error('Dados inválidos'),
                    409: error('E-mail já cadastrado'),
                    429: error('Muitas tentativas'),
                },
            },
        },
        '/api/auth/login': {
            post: {
                tags: ['Auth'],
                summary: 'Autentica e define o cookie de sessão',
                requestBody: {
                    required: true,
                    content: { 'application/json': { schema: { $ref: '#/components/schemas/LoginInput' } } },
                },
                responses: {
                    200: {
                        description: 'Login realizado. Cookie de sessão definido (Set-Cookie).',
                        content: { 'application/json': { schema: { $ref: '#/components/schemas/AuthResponse' } } },
                    },
                    400: error('Dados inválidos'),
                    401: error('E-mail ou senha incorretos'),
                    429: error('Muitas tentativas'),
                },
            },
        },
        '/api/auth/logout': {
            post: {
                tags: ['Auth'],
                summary: 'Encerra a sessão (remove o cookie)',
                responses: { 204: { description: 'Sessão encerrada' } },
            },
        },
        '/api/auth/me': {
            get: {
                tags: ['Auth'],
                summary: 'Retorna o usuário logado',
                security: secured,
                responses: {
                    200: {
                        description: 'Usuário atual',
                        content: { 'application/json': { schema: { $ref: '#/components/schemas/AuthResponse' } } },
                    },
                    401: error('Não autenticado'),
                },
            },
        },
        '/api/tracks': {
            get: {
                tags: ['Tracks'],
                summary: 'Lista todos os discos',
                responses: {
                    200: {
                        description: 'Lista de discos',
                        content: {
                            'application/json': {
                                schema: { type: 'array', items: { $ref: '#/components/schemas/Track' } },
                            },
                        },
                    },
                },
            },
            post: {
                tags: ['Tracks'],
                summary: 'Cadastra um novo disco',
                security: secured,
                requestBody: trackBody,
                responses: {
                    201: {
                        description: 'Disco criado',
                        content: { 'application/json': { schema: { $ref: '#/components/schemas/Track' } } },
                    },
                    400: error('Dados inválidos'),
                    401: error('Não autenticado'),
                },
            },
        },
        '/api/tracks/{id}': {
            get: {
                tags: ['Tracks'],
                summary: 'Busca um disco pelo ID',
                parameters: [idParam],
                responses: {
                    200: {
                        description: 'Disco encontrado',
                        content: { 'application/json': { schema: { $ref: '#/components/schemas/Track' } } },
                    },
                    404: error('Disco não encontrado'),
                },
            },
            put: {
                tags: ['Tracks'],
                summary: 'Atualiza um disco (dono ou admin)',
                security: secured,
                parameters: [idParam],
                requestBody: trackBody,
                responses: {
                    200: {
                        description: 'Disco atualizado',
                        content: { 'application/json': { schema: { $ref: '#/components/schemas/Track' } } },
                    },
                    400: error('Dados inválidos'),
                    401: error('Não autenticado'),
                    403: error('Sem permissão'),
                    404: error('Disco não encontrado'),
                },
            },
            delete: {
                tags: ['Tracks'],
                summary: 'Remove um disco (dono ou admin)',
                security: secured,
                parameters: [idParam],
                responses: {
                    204: { description: 'Disco removido' },
                    401: error('Não autenticado'),
                    403: error('Sem permissão'),
                    404: error('Disco não encontrado'),
                },
            },
        },
    },
    components: {
        securitySchemes: {
            cookieAuth: {
                type: 'apiKey',
                in: 'cookie',
                name: COOKIE_NAME,
                description: 'JWT em cookie httpOnly, definido por /api/auth/login ou /register.',
            },
        },
        schemas: {
            Error: {
                type: 'object',
                properties: {
                    error: { type: 'string', example: 'Dados inválidos.' },
                    details: { type: 'object', additionalProperties: { type: 'string' } },
                },
            },
            User: {
                type: 'object',
                properties: {
                    id: { type: 'integer', example: 1 },
                    name: { type: 'string', example: 'Steve' },
                    email: { type: 'string', format: 'email', example: 'steve@minecraft.com' },
                    role: { type: 'string', enum: ['user', 'admin'] },
                    created_at: { type: 'string', example: '2026-11-18 21:00:00' },
                },
            },
            AuthResponse: {
                type: 'object',
                properties: { user: { $ref: '#/components/schemas/User' } },
            },
            RegisterInput: {
                type: 'object',
                required: ['name', 'email', 'password'],
                properties: {
                    name: { type: 'string', minLength: 2, maxLength: 30, example: 'Steve' },
                    email: { type: 'string', format: 'email', example: 'steve@minecraft.com' },
                    password: { type: 'string', minLength: 8, maxLength: 72, format: 'password' },
                },
            },
            LoginInput: {
                type: 'object',
                required: ['email', 'password'],
                properties: {
                    email: { type: 'string', format: 'email', example: 'steve@minecraft.com' },
                    password: { type: 'string', format: 'password' },
                },
            },
            Track: {
                type: 'object',
                properties: {
                    id: { type: 'integer', example: 3 },
                    title: { type: 'string', example: 'C418 - Pigstep' },
                    author: { type: 'string', example: 'Lena Raine' },
                    src: { type: 'string', format: 'uri', example: 'https://exemplo.com/musica.ogg' },
                    user_id: { type: 'integer', nullable: true, description: 'Dono do disco (null = disco padrão)' },
                },
            },
            TrackInput: {
                type: 'object',
                required: ['title', 'author', 'src'],
                properties: {
                    title: { type: 'string', maxLength: 100, example: 'C418 - Pigstep' },
                    author: { type: 'string', maxLength: 100, example: 'Lena Raine' },
                    src: { type: 'string', format: 'uri', example: 'https://exemplo.com/musica.ogg' },
                },
            },
        },
    },
};
