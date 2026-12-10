// Middlewares de autenticação (JWT) e permissão por perfil (RBAC)
const jwt = require('jsonwebtoken');

// Confere se o token JWT veio no cabeçalho "Authorization: Bearer <token>"
function verificarToken(req, res, next) {
  const cabecalho = req.headers.authorization || '';
  const token = cabecalho.replace('Bearer ', '');

  if (!token) return res.status(401).json({ erro: 'Faça login para continuar' });

  try {
    req.usuario = jwt.verify(token, process.env.JWT_SEGREDO); // { id, nome, perfil }
    next();
  } catch {
    res.status(401).json({ erro: 'Token inválido ou expirado' });
  }
}

// Só deixa passar quem tem um dos perfis informados
// Ex.: permitir('admin', 'organizador')
function permitir(...perfis) {
  return (req, res, next) => {
    if (!perfis.includes(req.usuario.perfil)) {
      return res.status(403).json({ erro: 'Você não tem permissão para isso' });
    }
    next();
  };
}

module.exports = { verificarToken, permitir };
