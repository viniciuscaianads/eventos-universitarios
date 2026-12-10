import { Routes, Route, Navigate, Link, useNavigate } from 'react-router-dom';
import { usuarioLogado, sair } from './api';
import Login from './paginas/Login';
import Cadastro from './paginas/Cadastro';
import Eventos from './paginas/Eventos';
import MinhasInscricoes from './paginas/MinhasInscricoes';
import NovoEvento from './paginas/NovoEvento';
import MeusEventos from './paginas/MeusEventos';
import Inscritos from './paginas/Inscritos';
import Dashboard from './paginas/Dashboard';
import Usuarios from './paginas/Usuarios';
import Certificado from './paginas/Certificado';

const GESTOR = ['organizador', 'admin'];

// Protege a rota: precisa estar logado e (opcional) ter um dos perfis
function Protegida({ perfis, children }) {
  const usuario = usuarioLogado();
  if (!usuario) return <Navigate to="/login" />;
  if (perfis && !perfis.includes(usuario.perfil)) return <Navigate to="/" />;
  return children;
}

function Menu() {
  const usuario = usuarioLogado();
  const navegar = useNavigate();
  if (!usuario) return null;

  const gestor = GESTOR.includes(usuario.perfil);

  return (
    <nav className="menu">
      <strong>🎓 Eventos</strong>
      <Link to="/">Eventos</Link>
      <Link to="/minhas-inscricoes">Minhas inscrições</Link>
      {gestor && <Link to="/meus-eventos">Gerenciar eventos</Link>}
      {gestor && <Link to="/dashboard">Dashboard</Link>}
      {usuario.perfil === 'admin' && <Link to="/usuarios">Usuários</Link>}
      <span className="espaco" />
      <span>{usuario.nome} ({usuario.perfil})</span>
      <button onClick={() => { sair(); navegar('/login'); }}>Sair</button>
    </nav>
  );
}

export default function App() {
  return (
    <>
      <Menu />
      <main className="conteudo">
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/cadastro" element={<Cadastro />} />
          <Route path="/certificado/:codigo" element={<Certificado />} />

          <Route path="/" element={<Protegida><Eventos /></Protegida>} />
          <Route path="/minhas-inscricoes" element={<Protegida><MinhasInscricoes /></Protegida>} />
          <Route path="/novo-evento" element={<Protegida perfis={GESTOR}><NovoEvento /></Protegida>} />
          <Route path="/meus-eventos" element={<Protegida perfis={GESTOR}><MeusEventos /></Protegida>} />
          <Route path="/eventos/:id/inscritos" element={<Protegida perfis={GESTOR}><Inscritos /></Protegida>} />
          <Route path="/dashboard" element={<Protegida perfis={GESTOR}><Dashboard /></Protegida>} />
          <Route path="/usuarios" element={<Protegida perfis={['admin']}><Usuarios /></Protegida>} />
        </Routes>
      </main>
    </>
  );
}
