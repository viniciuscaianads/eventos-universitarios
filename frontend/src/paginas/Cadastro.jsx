import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api';

export default function Cadastro() {
  const [form, setForm] = useState({ nome: '', email: '', senha: '' });
  const [erro, setErro] = useState('');
  const navegar = useNavigate();

  const mudar = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function cadastrar(e) {
    e.preventDefault();
    try {
      await api('/usuarios/cadastro', { method: 'POST', body: form });
      alert('Cadastro feito! Agora faça login.');
      navegar('/login');
    } catch (err) {
      setErro(err.message);
    }
  }

  return (
    <form className="caixa" onSubmit={cadastrar}>
      <h1>Criar conta</h1>
      {erro && <p className="erro">{erro}</p>}
      <label>Nome<input name="nome" value={form.nome} onChange={mudar} required /></label>
      <label>E-mail<input name="email" type="email" value={form.email} onChange={mudar} required /></label>
      <label>Senha<input name="senha" type="password" value={form.senha} onChange={mudar} required minLength={6} /></label>
      <button>Cadastrar</button>
      <p>Já tem conta? <Link to="/login">Entrar</Link></p>
    </form>
  );
}
