// Conexão com o MySQL (pool de conexões)
const mysql = require('mysql2/promise');

const db = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_SENHA,
  database: process.env.DB_NOME,
});

module.exports = db;
