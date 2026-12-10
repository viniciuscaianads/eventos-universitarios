import { useEffect, useState } from 'react';
import { api, API_URL, formatarData } from '../api';

export default function Eventos() {
  const [eventos, setEventos] = useState([]);
  const [busca, setBusca] = useState('');

  const carregar = () => api('/eventos').then(setEventos).catch((e) => alert(e.message));
  useEffect(() => { carregar(); }, []);

  async function inscrever(id) {
    try {
      const r = await api('/inscricoes', { method: 'POST', body: { evento_id: id } });
      alert(r.mensagem);
      carregar();
    } catch (e) {
      alert(e.message);
    }
  }

  const filtrados = eventos.filter((e) => e.titulo.toLowerCase().includes(busca.toLowerCase()));

  return (
    <>
      <h1>Eventos</h1>
      <input placeholder="Buscar evento..." value={busca} onChange={(e) => setBusca(e.target.value)} />
      <br /><br />
      <div className="grade">
        {filtrados.map((ev) => {
          const restantes = ev.vagas - ev.inscritos;
          return (
            <div className="cartao" key={ev.id}>
              {ev.banner && <img src={`${API_URL}/uploads/${ev.banner}`} alt="" />}
              <div className="corpo">
                <h3>{ev.titulo}</h3>
                <p>{ev.descricao}</p>
                <p>📅 {formatarData(ev.data_evento)} · 📍 {ev.local}</p>
                <p>⏱ {ev.carga_horaria}h · 👤 {ev.organizador}</p>
                <p><b>{restantes > 0 ? `${restantes} vaga(s) restante(s)` : 'Vagas esgotadas'}</b></p>
                <button disabled={restantes <= 0} onClick={() => inscrever(ev.id)}>Inscrever-se</button>
              </div>
            </div>
          );
        })}
      </div>
      {!filtrados.length && <p>Nenhum evento encontrado.</p>}
    </>
  );
}
