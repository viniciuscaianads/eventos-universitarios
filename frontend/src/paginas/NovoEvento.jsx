import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api';

export default function NovoEvento() {
  const [erro, setErro] = useState('');
  const navegar = useNavigate();

  async function salvar(e) {
    e.preventDefault();
    // FormData pega todos os campos do formulário, inclusive o arquivo do banner
    const dados = new FormData(e.target);
    try {
      await api('/eventos', { method: 'POST', body: dados });
      alert('Evento criado!');
      navegar('/meus-eventos');
    } catch (err) {
      setErro(err.message);
    }
  }

  return (
    <>
      <h1>Novo evento</h1>
      <form className="formulario" onSubmit={salvar}>
        {erro && <p className="erro">{erro}</p>}
        <label>Título<input name="titulo" required /></label>
        <label>Descrição<textarea name="descricao" rows={3} /></label>
        <label>Local<input name="local" /></label>
        <label>Data e hora<input name="data_evento" type="datetime-local" required /></label>
        <label>Carga horária (horas)<input name="carga_horaria" type="number" min="1" defaultValue={2} /></label>
        <label>Vagas<input name="vagas" type="number" min="1" required /></label>
        <label>Banner (imagem até 2 MB)<input name="banner" type="file" accept="image/*" /></label>
        <button>Salvar evento</button>
      </form>
    </>
  );
}
