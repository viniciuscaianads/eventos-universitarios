// API de certificados: gerar (para quem teve presença) e consultar pelo código
const router = require('express').Router();
const crypto = require('crypto');
const db = require('../db');
const { verificarToken, permitir } = require('../auth');

// Gera os certificados de todos os presentes de um evento
router.post('/evento/:eventoId', verificarToken, permitir('organizador', 'admin'), async (req, res) => {
  const [presentes] = await db.query(
    `SELECT i.id FROM inscricoes i
     LEFT JOIN certificados c ON c.inscricao_id = i.id
     WHERE i.evento_id = ? AND i.presente = TRUE AND c.id IS NULL`,
    [req.params.eventoId]
  );

  for (const inscricao of presentes) {
    const codigo = crypto.randomBytes(5).toString('hex').toUpperCase(); // ex.: 3F9A1C7B2E
    await db.query('INSERT INTO certificados (inscricao_id, codigo) VALUES (?, ?)', [inscricao.id, codigo]);
  }
  res.json({ mensagem: `${presentes.length} certificado(s) gerado(s)` });
});

// Consulta pública do certificado pelo código (serve para validar)
router.get('/:codigo', async (req, res) => {
  const [linhas] = await db.query(
    `SELECT c.codigo, c.emitido_em, u.nome, e.titulo, e.data_evento, e.carga_horaria, e.local
     FROM certificados c
     JOIN inscricoes i ON i.id = c.inscricao_id
     JOIN usuarios u ON u.id = i.usuario_id
     JOIN eventos e ON e.id = i.evento_id
     WHERE c.codigo = ?`,
    [req.params.codigo]
  );
  if (!linhas.length) return res.status(404).json({ erro: 'Certificado não encontrado' });
  res.json(linhas[0]);
});

module.exports = router;
