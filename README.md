### _Acesse: https://minecraft-jukebox.up.railway.app/_

# Minecraft Jukebox - Full-Stack Web Application

Aplicação web inspirada na Jukebox do Minecraft: visual retrô, player de áudio, cadastro de usuários e gerenciamento (CRUD) de discos personalizados, com API REST documentada.

## Tecnologias

- **Front-end:** HTML5, CSS3 e JavaScript Vanilla (pasta `public/`)
- **Back-end:** Node.js + Express 5, arquitetura MVC
- **Banco de dados:** SQLite (`sqlite3`)
- **Autenticação:** JWT (`jsonwebtoken`) em cookie seguro + senhas com `bcryptjs`
- **Segurança:** `helmet` (CSP e headers), `express-rate-limit`, validação de entrada, checagem de `Origin`
- **Documentação:** Swagger UI (`swagger-ui-express`) em `/api-docs`
- **Deploy:** Railway

## Estrutura

```
server.js                  # ponto de entrada (inicia banco e servidor)
public/                    # View: index.html, style.css, script.js
src/
  app.js                   # configuração do Express (middlewares, rotas, estáticos)
  config/                  # env.js (variáveis) e database.js (SQLite + migração)
  models/                  # acesso ao banco (userModel, trackModel)
  controllers/             # regras de negócio (authController, trackController)
  routes/                  # rotas (/api/auth, /api/tracks)
  middlewares/             # authenticate, validators, rateLimiters, originCheck, errorHandler
  docs/swagger.js          # especificação OpenAPI
  utils/                   # token (JWT), cookies, HttpError
```

## Como executar

Pré-requisito: Node.js 22 ou superior.

```bash
git clone https://github.com/pamelactrlplay/minecraft-jukebox.git
cd minecraft-jukebox
npm install
cp .env.example .env      # no Windows (CMD): copy .env.example .env
npm start                 # ou: npm run dev (recarrega ao salvar)
```

Acesse `http://localhost:3000` (app) e `http://localhost:3000/api-docs` (Swagger).

### Variáveis de ambiente

| Variável | Descrição |
| --- | --- |
| `NODE_ENV` | `production` ativa cookie `Secure` + prefixo `__Host-` e exige `JWT_SECRET` |
| `PORT` | Porta do servidor (padrão `3000`) |
| `JWT_SECRET` | **Obrigatório em produção** (mín. 32 caracteres). Gere com `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"` |
| `JWT_EXPIRES_IN` | Duração da sessão (padrão `2h`) |
| `DB_PATH` | Arquivo SQLite (padrão `./jukebox.db`) |
| `ADMIN_EMAIL` | Quem se cadastrar com este e-mail vira admin |
| `ALLOWED_ORIGINS` | Origens extras para CORS, separadas por vírgula (vazio = só mesma origem) |

No Railway, defina `NODE_ENV=production` e `JWT_SECRET` em *Variables*. Atenção: o SQLite fica em disco local, então use um Volume e aponte `DB_PATH` para ele (ex.: `/data/jukebox.db`) para não perder os dados a cada deploy.

## API

| Método | Rota | Acesso | Descrição |
| --- | --- | --- | --- |
| POST | `/api/auth/register` | público | Cria conta e inicia sessão |
| POST | `/api/auth/login` | público | Login (define o cookie) |
| POST | `/api/auth/logout` | público | Remove o cookie |
| GET | `/api/auth/me` | logado | Usuário atual |
| GET | `/api/tracks` | público | Lista discos |
| GET | `/api/tracks/:id` | público | Busca um disco |
| POST | `/api/tracks` | logado | Cadastra disco |
| PUT | `/api/tracks/:id` | dono ou admin | Atualiza disco |
| DELETE | `/api/tracks/:id` | dono ou admin | Remove disco |

POST/PUT(register, tracks)- Precisa ter body
{
  chave:valor
}

GET/DELETE - é sempre com body vazio
{}

Documentação interativa completa em `/api-docs`. No Swagger, faça `POST /api/auth/login` e o navegador passa a enviar o cookie nas demais chamadas.

## Segurança da sessão

- O JWT (HS256, com `iss`, `aud` e expiração) vai num cookie **`HttpOnly`** (JavaScript não lê, mitiga roubo por XSS), **`Secure`** em produção, **`SameSite=Strict`** e prefixo **`__Host-`** em produção.
- Mutações (`POST/PUT/DELETE`) rejeitam `Origin` diferente do site, como defesa extra contra CSRF.
- Login e cadastro têm limite de 10 tentativas por 15 min por IP; senhas usam bcrypt (custo 12); a resposta de login não revela se o e-mail existe.
- O token é *stateless*: o logout apaga o cookie no navegador, mas um token já copiado vale até expirar (`JWT_EXPIRES_IN`).
- Bancos criados antes desta versão são migrados automaticamente (coluna `user_id` em `tracks`). Os discos antigos ficam sem dono: só um admin consegue removê-los.
