import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, formatarData } from '../api';

export default function MinhasInscricoes() {
  const [inscricoes, setInscricoes] = useState([]);

  const carregar = () => api('/inscricoes/minhas').then(setInscricoes);
  useEffect(() => { carregar(); }, []);

  async function cancelar(id) {
    if (!confirm('Cancelar esta inscrição?')) return;
    await api(`/inscricoes/${id}`, { method: 'DELETE' });
    carregar();
  }

  return (
    <>
      <h1>Minhas inscrições</h1>
      <table>
        <thead>
          <tr><th>Evento</th><th>Data</th><th>Local</th><th>Presença</th><th>Certificado</th><th></th></tr>
        </thead>
        <tbody>
          {inscricoes.map((i) => (
            <tr key={i.id}>
              <td>{i.titulo}</td>
              <td>{formatarData(i.data_evento)}</td>
              <td>{i.local}</td>
              <td>{i.presente ? '✅ Presente' : '—'}</td>
              <td>{i.codigo ? <Link to={`/certificado/${i.codigo}`}>Ver certificado</Link> : 'Ainda não emitido'}</td>
              <td>{!i.presente && <button className="perigo" onClick={() => cancelar(i.id)}>Cancelar</button>}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {!inscricoes.length && <p>Você ainda não se inscreveu em nenhum evento.</p>}
    </>
  );
}
