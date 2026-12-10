// API de eventos: listar, criar (com upload do banner), editar e excluir
const router = require('express').Router();
const multer = require('multer');
const path = require('path');
const db = require('../db');
const { verificarToken, permitir } = require('../auth');

// Upload: salva a imagem na pasta /uploads com um nome único
const upload = multer({
  storage: multer.diskStorage({
    destination: path.join(__dirname, '..', '..', 'uploads'),
    filename: (req, file, cb) => cb(null, Date.now() + path.extname(file.originalname)),
  }),
  limits: { fileSize: 2 * 1024 * 1024 }, // até 2 MB
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) cb(null, true);
    else cb(new Error('Envie apenas imagens'));
  },
});

// Consulta base: traz o evento com o nome do organizador e quantos inscritos tem
const SQL_EVENTOS = `
  SELECT e.*, u.nome AS organizador,
         (SELECT COUNT(*) FROM inscricoes i WHERE i.evento_id = e.id) AS inscritos
  FROM eventos e
  JOIN usuarios u ON u.id = e.organizador_id`;

// Lista todos os eventos (qualquer usuário logado)
router.get('/', verificarToken, async (req, res) => {
  const [linhas] = await db.query(SQL_EVENTOS + ' ORDER BY e.data_evento');
  res.json(linhas);
});

// Eventos do organizador logado (admin vê todos)
router.get('/meus', verificarToken, permitir('organizador', 'admin'), async (req, res) => {
  const [linhas] = req.usuario.perfil === 'admin'
    ? await db.query(SQL_EVENTOS + ' ORDER BY e.data_evento')
    : await db.query(SQL_EVENTOS + ' WHERE e.organizador_id = ? ORDER BY e.data_evento', [req.usuario.id]);
  res.json(linhas);
});

// Criar evento (organizador ou admin)
router.post('/', verificarToken, permitir('organizador', 'admin'), upload.single('banner'), async (req, res) => {
  const { titulo, descricao, local, data_evento, carga_horaria, vagas } = req.body;
  if (!titulo || !data_evento || !vagas) {
    return res.status(400).json({ erro: 'Título, data e vagas são obrigatórios' });
  }
  const banner = req.file ? req.file.filename : null;

  await db.query(
    `INSERT INTO eventos (titulo, descricao, local, data_evento, carga_horaria, vagas, banner, organizador_id)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [titulo, descricao, local, data_evento, carga_horaria || 2, vagas, banner, req.usuario.id]
  );
  res.status(201).json({ mensagem: 'Evento criado' });
});

// Confere se o usuário pode mexer no evento (dono ou admin)
async function podeEditar(req, res) {
  const [linhas] = await db.query('SELECT organizador_id FROM eventos WHERE id = ?', [req.params.id]);
  if (!linhas.length) { res.status(404).json({ erro: 'Evento não encontrado' }); return false; }
  if (req.usuario.perfil !== 'admin' && linhas[0].organizador_id !== req.usuario.id) {
    res.status(403).json({ erro: 'Esse evento não é seu' }); return false;
  }
  return true;
}

// Editar evento
router.put('/:id', verificarToken, permitir('organizador', 'admin'), async (req, res) => {
  if (!(await podeEditar(req, res))) return;
  const { titulo, descricao, local, data_evento, carga_horaria, vagas } = req.body;
  await db.query(
    'UPDATE eventos SET titulo=?, descricao=?, local=?, data_evento=?, carga_horaria=?, vagas=? WHERE id=?',
    [titulo, descricao, local, data_evento, carga_horaria, vagas, req.params.id]
  );
  res.json({ mensagem: 'Evento atualizado' });
});

// Excluir evento
router.delete('/:id', verificarToken, permitir('organizador', 'admin'), async (req, res) => {
  if (!(await podeEditar(req, res))) return;
  await db.query('DELETE FROM eventos WHERE id = ?', [req.params.id]);
  res.json({ mensagem: 'Evento excluído' });
});

module.exports = router;
