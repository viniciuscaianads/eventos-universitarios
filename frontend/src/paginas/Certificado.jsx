import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { api } from '../api';

export default function Certificado() {
  const { codigo } = useParams();
  const [c, setC] = useState(null);
  const [erro, setErro] = useState('');

  useEffect(() => {
    api(`/certificados/${codigo}`).then(setC).catch((e) => setErro(e.message));
  }, [codigo]);

  if (erro) return <p className="erro">{erro}</p>;
  if (!c) return <p>Carregando...</p>;

  return (
    <>
      <div className="certificado">
        <h1>Certificado</h1>
        <p>Certificamos que <b>{c.nome}</b> participou do evento</p>
        <p><b>{c.titulo}</b></p>
        <p>
          realizado em {new Date(c.data_evento).toLocaleDateString('pt-BR')} no local {c.local},
          com carga horária de <b>{c.carga_horaria} hora(s)</b>.
        </p>
        <br />
        <small>
          Emitido em {new Date(c.emitido_em).toLocaleDateString('pt-BR')} · Código de validação: <b>{c.codigo}</b>
        </small>
      </div>
      <p className="nao-imprimir" style={{ textAlign: 'center' }}>
        <button onClick={() => window.print()}>Imprimir / Salvar em PDF</button>
      </p>
    </>
  );
}
