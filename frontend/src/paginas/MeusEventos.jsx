import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, formatarData } from '../api';

export default function MeusEventos() {
  const [eventos, setEventos] = useState([]);

  const carregar = () => api('/eventos/meus').then(setEventos);
  useEffect(() => { carregar(); }, []);

  async function excluir(id) {
    if (!confirm('Excluir este evento? As inscrições também serão apagadas.')) return;
    try {
      await api(`/eventos/${id}`, { method: 'DELETE' });
      carregar();
    } catch (e) {
      alert(e.message);
    }
  }

  return (
    <>
      <div className="topo">
        <h1>Gerenciar eventos</h1>
        <Link className="botao" to="/novo-evento">+ Novo evento</Link>
      </div>
      <table>
        <thead>
          <tr><th>Evento</th><th>Data</th><th>Inscritos / Vagas</th><th>Ações</th></tr>
        </thead>
        <tbody>
          {eventos.map((ev) => (
            <tr key={ev.id}>
              <td>{ev.titulo}</td>
              <td>{formatarData(ev.data_evento)}</td>
              <td>{ev.inscritos} / {ev.vagas}</td>
              <td className="acoes">
                <Link className="botao" to={`/eventos/${ev.id}/inscritos`}>Inscritos</Link>
                <button className="perigo" onClick={() => excluir(ev.id)}>Excluir</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {!eventos.length && <p>Nenhum evento cadastrado ainda.</p>}
    </>
  );
}
