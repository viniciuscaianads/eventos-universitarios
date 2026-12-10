require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());

// Deixa as imagens enviadas acessíveis em http://localhost:3001/uploads/arquivo.jpg
app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));

app.use('/api/usuarios', require('./rotas/usuarios'));
app.use('/api/eventos', require('./rotas/eventos'));
app.use('/api/inscricoes', require('./rotas/inscricoes'));
app.use('/api/certificados', require('./rotas/certificados'));
app.use('/api/relatorios', require('./rotas/relatorios'));

// Erros não tratados (ex.: arquivo inválido no upload)
app.use((err, req, res, next) => {
  console.error(err.message);
  res.status(400).json({ erro: err.message });
});

const porta = process.env.PORTA || 3001;
app.listen(porta, () => console.log(`API rodando em http://localhost:${porta}`));
