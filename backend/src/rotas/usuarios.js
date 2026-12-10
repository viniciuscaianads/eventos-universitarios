// API de usuários: cadastro, login, perfil e gestão (admin)
const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../db');
const { verificarToken, permitir } = require('../auth');

// Cadastro (todo mundo entra como aluno; o admin muda o perfil depois)
router.post('/cadastro', async (req, res) => {
  const { nome, email, senha } = req.body;
  if (!nome || !email || !senha) return res.status(400).json({ erro: 'Preencha todos os campos' });

  const [existe] = await db.query('SELECT id FROM usuarios WHERE email = ?', [email]);
  if (existe.length) return res.status(400).json({ erro: 'E-mail já cadastrado' });

  const hash = await bcrypt.hash(senha, 10);
  await db.query('INSERT INTO usuarios (nome, email, senha) VALUES (?, ?, ?)', [nome, email, hash]);
  res.status(201).json({ mensagem: 'Cadastro feito! Agora faça login.' });
});

// Login: confere a senha e devolve o token JWT
router.post('/login', async (req, res) => {
  const { email, senha } = req.body;
  const [linhas] = await db.query('SELECT * FROM usuarios WHERE email = ?', [email]);
  const usuario = linhas[0];

  if (!usuario || !(await bcrypt.compare(senha, usuario.senha))) {
    return res.status(401).json({ erro: 'E-mail ou senha incorretos' });
  }

  const dados = { id: usuario.id, nome: usuario.nome, perfil: usuario.perfil };
  const token = jwt.sign(dados, process.env.JWT_SEGREDO, { expiresIn: '8h' });
  res.json({ token, usuario: dados });
});

// Dados do usuário logado
router.get('/eu', verificarToken, (req, res) => res.json(req.usuario));

// Lista de usuários (só admin)
router.get('/', verificarToken, permitir('admin'), async (req, res) => {
  const [linhas] = await db.query('SELECT id, nome, email, perfil, criado_em FROM usuarios ORDER BY nome');
  res.json(linhas);
});

// Mudar o perfil de um usuário (só admin)
router.put('/:id/perfil', verificarToken, permitir('admin'), async (req, res) => {
  const { perfil } = req.body;
  if (!['aluno', 'organizador', 'admin'].includes(perfil)) {
    return res.status(400).json({ erro: 'Perfil inválido' });
  }
  await db.query('UPDATE usuarios SET perfil = ? WHERE id = ?', [perfil, req.params.id]);
  res.json({ mensagem: 'Perfil atualizado' });
});

module.exports = router;
