import { useEffect, useState } from 'react';
import { api } from '../api';

export default function Dashboard() {
  const [dados, setDados] = useState(null);

  useEffect(() => { api('/relatorios/dashboard').then(setDados); }, []);

  if (!dados) return <p>Carregando...</p>;
  const { totais, porEvento } = dados;

  return (
    <>
      <h1>Dashboard</h1>
      <div className="numeros">
        <div className="numero"><b>{totais.usuarios}</b>Usuários</div>
        <div className="numero"><b>{totais.eventos}</b>Eventos</div>
        <div className="numero"><b>{totais.inscricoes}</b>Inscrições</div>
        <div className="numero"><b>{totais.certificados}</b>Certificados</div>
      </div>

      <h2>Ocupação por evento</h2>
      <table>
        <thead>
          <tr><th>Evento</th><th>Inscritos</th><th>Presentes</th><th>Vagas</th><th style={{ width: '30%' }}>Ocupação</th></tr>
        </thead>
        <tbody>
          {porEvento.map((ev) => {
            const ocupacao = Math.round((ev.inscritos / ev.vagas) * 100);
            return (
              <tr key={ev.id}>
                <td>{ev.titulo}</td>
                <td>{ev.inscritos}</td>
                <td>{ev.presentes}</td>
                <td>{ev.vagas}</td>
                <td>
                  <div className="barra"><div style={{ width: `${Math.min(ocupacao, 100)}%` }} /></div>
                  {ocupacao}%
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </>
  );
}
