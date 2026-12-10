// API de inscrições: inscrever, cancelar, ver inscritos e marcar presença
const router = require('express').Router();
const db = require('../db');
const { verificarToken, permitir } = require('../auth');

// Minhas inscrições (com o código do certificado, se já foi emitido)
router.get('/minhas', verificarToken, async (req, res) => {
  const [linhas] = await db.query(
    `SELECT i.id, i.presente, e.titulo, e.data_evento, e.local, c.codigo
     FROM inscricoes i
     JOIN eventos e ON e.id = i.evento_id
     LEFT JOIN certificados c ON c.inscricao_id = i.id
     WHERE i.usuario_id = ?
     ORDER BY e.data_evento`,
    [req.usuario.id]
  );
  res.json(linhas);
});

// Inscrever-se em um evento (com controle de vagas)
router.post('/', verificarToken, async (req, res) => {
  const { evento_id } = req.body;

  const [eventos] = await db.query(
    `SELECT e.vagas, (SELECT COUNT(*) FROM inscricoes i WHERE i.evento_id = e.id) AS inscritos
     FROM eventos e WHERE e.id = ?`,
    [evento_id]
  );
  const evento = eventos[0];
  if (!evento) return res.status(404).json({ erro: 'Evento não encontrado' });
  if (evento.inscritos >= evento.vagas) return res.status(400).json({ erro: 'Vagas esgotadas' });

  try {
    await db.query('INSERT INTO inscricoes (usuario_id, evento_id) VALUES (?, ?)', [req.usuario.id, evento_id]);
    res.status(201).json({ mensagem: 'Inscrição realizada!' });
  } catch (e) {
    if (e.code === 'ER_DUP_ENTRY') return res.status(400).json({ erro: 'Você já está inscrito' });
    throw e;
  }
});

// Cancelar a própria inscrição
router.delete('/:id', verificarToken, async (req, res) => {
  await db.query('DELETE FROM inscricoes WHERE id = ? AND usuario_id = ?', [req.params.id, req.usuario.id]);
  res.json({ mensagem: 'Inscrição cancelada' });
});

// Lista de inscritos de um evento (organizador ou admin)
router.get('/evento/:eventoId', verificarToken, permitir('organizador', 'admin'), async (req, res) => {
  const [linhas] = await db.query(
    `SELECT i.id, i.presente, u.nome, u.email, c.codigo
     FROM inscricoes i
     JOIN usuarios u ON u.id = i.usuario_id
     LEFT JOIN certificados c ON c.inscricao_id = i.id
     WHERE i.evento_id = ?
     ORDER BY u.nome`,
    [req.params.eventoId]
  );
  res.json(linhas);
});

// Marcar / desmarcar presença
router.put('/:id/presenca', verificarToken, permitir('organizador', 'admin'), async (req, res) => {
  await db.query('UPDATE inscricoes SET presente = ? WHERE id = ?', [req.body.presente ? 1 : 0, req.params.id]);
  res.json({ mensagem: 'Presença atualizada' });
});

module.exports = router;
