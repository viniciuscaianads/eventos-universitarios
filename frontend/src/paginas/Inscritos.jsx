import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api, baixar } from '../api';

export default function Inscritos() {
  const { id } = useParams();
  const [inscritos, setInscritos] = useState([]);

  const carregar = () => api(`/inscricoes/evento/${id}`).then(setInscritos);
  useEffect(() => { carregar(); }, [id]);

  async function marcarPresenca(inscricao) {
    await api(`/inscricoes/${inscricao.id}/presenca`, { method: 'PUT', body: { presente: !inscricao.presente } });
    carregar();
  }

  async function gerarCertificados() {
    const r = await api(`/certificados/evento/${id}`, { method: 'POST' });
    alert(r.mensagem);
    carregar();
  }

  return (
    <>
      <div className="topo">
        <h1>Inscritos</h1>
        <div className="acoes">
          <button className="secundario" onClick={() => baixar(`/relatorios/evento/${id}/csv`, `inscritos-${id}.csv`)}>
            Baixar relatório (CSV)
          </button>
          <button onClick={gerarCertificados}>Gerar certificados dos presentes</button>
        </div>
      </div>
      <table>
        <thead>
          <tr><th>Nome</th><th>E-mail</th><th>Presença</th><th>Certificado</th></tr>
        </thead>
        <tbody>
          {inscritos.map((i) => (
            <tr key={i.id}>
              <td>{i.nome}</td>
              <td>{i.email}</td>
              <td>
                <label>
                  <input type="checkbox" style={{ width: 'auto' }} checked={!!i.presente}
                         onChange={() => marcarPresenca(i)} /> Presente
                </label>
              </td>
              <td>{i.codigo ? <Link to={`/certificado/${i.codigo}`}>{i.codigo}</Link> : '—'}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {!inscritos.length && <p>Ninguém se inscreveu ainda.</p>}
    </>
  );
}
