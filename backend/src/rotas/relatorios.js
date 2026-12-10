// Dashboard e relatórios (organizador e admin)
const router = require('express').Router();
const db = require('../db');
const { verificarToken, permitir } = require('../auth');

router.use(verificarToken, permitir('organizador', 'admin'));

// Números gerais para os cards do dashboard
router.get('/dashboard', async (req, res) => {
  const [[totais]] = await db.query(`
    SELECT
      (SELECT COUNT(*) FROM usuarios) AS usuarios,
      (SELECT COUNT(*) FROM eventos) AS eventos,
      (SELECT COUNT(*) FROM inscricoes) AS inscricoes,
      (SELECT COUNT(*) FROM certificados) AS certificados`);

  // Por evento: inscritos, presentes e ocupação das vagas
  const [porEvento] = await db.query(`
    SELECT e.id, e.titulo, e.vagas,
           COUNT(i.id) AS inscritos,
           COALESCE(SUM(i.presente), 0) AS presentes
    FROM eventos e
    LEFT JOIN inscricoes i ON i.evento_id = e.id
    GROUP BY e.id
    ORDER BY e.data_evento`);

  res.json({ totais, porEvento });
});

// Relatório de inscritos de um evento em CSV (abre no Excel)
router.get('/evento/:eventoId/csv', async (req, res) => {
  const [linhas] = await db.query(
    `SELECT u.nome, u.email, IF(i.presente, 'Sim', 'Não') AS presente, i.data_inscricao
     FROM inscricoes i JOIN usuarios u ON u.id = i.usuario_id
     WHERE i.evento_id = ? ORDER BY u.nome`,
    [req.params.eventoId]
  );

  let csv = 'Nome;E-mail;Presente;Data da inscrição\n';
  for (const l of linhas) {
    csv += `${l.nome};${l.email};${l.presente};${new Date(l.data_inscricao).toLocaleString('pt-BR')}\n`;
  }

  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename=inscritos-evento-${req.params.eventoId}.csv`);
  res.send('﻿' + csv); // ﻿ faz o Excel entender os acentos
});

module.exports = router;
