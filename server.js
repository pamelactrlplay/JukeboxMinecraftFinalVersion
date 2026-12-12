const config = require('./src/config/env');
const { init } = require('./src/config/database');
const app = require('./src/app');

init()
    .then(() => {
        app.listen(config.port, () => {
            console.log(`Servidor rodando em http://localhost:${config.port}`);
            console.log(`Documentação Swagger em http://localhost:${config.port}/api-docs`);
        });
    })
    .catch((err) => {
        console.error('Falha ao iniciar o banco de dados:', err);
        process.exit(1);
    });
