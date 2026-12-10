import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api';

export default function Login() {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState('');
  const navegar = useNavigate();

  async function entrar(e) {
    e.preventDefault();
    try {
      const dados = await api('/usuarios/login', { method: 'POST', body: { email, senha } });
      localStorage.setItem('token', dados.token);
      localStorage.setItem('usuario', JSON.stringify(dados.usuario));
      navegar('/');
    } catch (err) {
      setErro(err.message);
    }
  }

  return (
    <form className="caixa" onSubmit={entrar}>
      <h1>Entrar</h1>
      {erro && <p className="erro">{erro}</p>}
      <label>E-mail<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required /></label>
      <label>Senha<input type="password" value={senha} onChange={(e) => setSenha(e.target.value)} required /></label>
      <button>Entrar</button>
      <p>Não tem conta? <Link to="/cadastro">Cadastre-se</Link></p>
    </form>
  );
}
