# Sistema de Gestão de Eventos Universitários

Plataforma para criação e gerenciamento de eventos acadêmicos.

**Tecnologias:** Node.js + Express, MySQL, JWT, bcrypt, Multer (upload) e React (Vite).

## Funcionalidades

- Login e cadastro de usuários (senha com bcrypt, sessão com token JWT)
- Perfis: **Aluno**, **Organizador** e **Administrador** (controle de permissões RBAC)
- Criação de eventos com upload de banner (imagem)
- Inscrição em eventos com **controle de vagas** (não deixa passar do limite nem se inscrever duas vezes)
- Lista de presença e **geração de certificados** com código de validação
- **Dashboard** com métricas e relatório de inscritos em CSV (abre no Excel)

## O que cada perfil pode fazer

| Ação | Aluno | Organizador | Admin |
|---|:-:|:-:|:-:|
| Ver eventos e se inscrever | ✅ | ✅ | ✅ |
| Ver suas inscrições e certificados | ✅ | ✅ | ✅ |
| Criar / excluir os próprios eventos | | ✅ | ✅ |
| Marcar presença e gerar certificados | | ✅ | ✅ |
| Dashboard e relatórios | | ✅ | ✅ |
| Excluir evento de outra pessoa | | | ✅ |
| Gerenciar usuários e mudar perfis | | | ✅ |

## Como rodar

Precisa ter instalado: **Node.js** e **MySQL**.

### 1. Banco de dados
Abra o arquivo `backend/banco.sql` no MySQL Workbench e execute tudo (⚡).
Ele cria o banco `eventos_universitarios`, as tabelas e dados de teste.

### 2. API (backend)
```
cd backend
copy .env.example .env
```
Abra o `.env` e coloque a senha do seu MySQL em `DB_SENHA`. Depois:
```
npm install
npm start
```
A API fica em http://localhost:3001

### 3. Site (frontend)
Em outro terminal:
```
cd frontend
npm install
npm run dev
```
Abra http://localhost:5173

### Atalho (só no PC onde o MySQL portátil está em `C:\dev\mysql`)
Rode `iniciar.ps1`: ele liga o MySQL, cria o banco na primeira vez, sobe a API e o site e abre o navegador.

### Usuários de teste (senha de todos: `123456`)
- admin@email.com — Administrador
- organizador@email.com — Organizador
- aluno@email.com — Aluno

## Fluxo para apresentar
1. Entrar como **aluno** e se inscrever em um evento (o "Workshop de Git" tem só 2 vagas, dá pra mostrar o esgotamento).
2. Entrar como **organizador** → Gerenciar eventos → criar um evento com banner.
3. Abrir **Inscritos** de um evento → marcar presença → **Gerar certificados** → baixar o CSV.
4. Voltar como **aluno** → Minhas inscrições → **Ver certificado** → Imprimir/Salvar em PDF.
5. Entrar como **admin** → Usuários (mudar perfil) e Dashboard.
6. Tentar abrir `/usuarios` logado como aluno: a API responde 403 (sem permissão).

## Estrutura e divisão da equipe

| Parte | Arquivos |
|---|---|
| Front-end de autenticação | `frontend/src/paginas/Login.jsx`, `Cadastro.jsx`, `frontend/src/api.js`, rotas protegidas em `App.jsx` |
| Front-end de eventos | `frontend/src/paginas/Eventos.jsx`, `NovoEvento.jsx`, `MeusEventos.jsx`, `Inscritos.jsx`, `MinhasInscricoes.jsx`, `Certificado.jsx` |
| API de usuários | `backend/src/rotas/usuarios.js`, `backend/src/auth.js` (JWT + RBAC) |
| API de eventos e inscrições | `backend/src/rotas/eventos.js` (com upload), `inscricoes.js`, `certificados.js` |
| Dashboard e relatórios | `backend/src/rotas/relatorios.js`, `frontend/src/paginas/Dashboard.jsx`, `Usuarios.jsx` |

Banco: `backend/banco.sql` (tabelas usuarios, eventos, inscricoes, certificados).

## Rotas da API

| Método | Rota | Quem pode |
|---|---|---|
| POST | /api/usuarios/cadastro | público |
| POST | /api/usuarios/login | público |
| GET | /api/usuarios | admin |
| PUT | /api/usuarios/:id/perfil | admin |
| GET | /api/eventos | logado |
| GET | /api/eventos/meus | organizador, admin |
| POST | /api/eventos (multipart, campo `banner`) | organizador, admin |
| PUT / DELETE | /api/eventos/:id | dono do evento ou admin |
| GET | /api/inscricoes/minhas | logado |
| POST | /api/inscricoes | logado |
| DELETE | /api/inscricoes/:id | dono da inscrição |
| GET | /api/inscricoes/evento/:id | organizador, admin |
| PUT | /api/inscricoes/:id/presenca | organizador, admin |
| POST | /api/certificados/evento/:id | organizador, admin |
| GET | /api/certificados/:codigo | público (validação) |
| GET | /api/relatorios/dashboard | organizador, admin |
| GET | /api/relatorios/evento/:id/csv | organizador, admin |
