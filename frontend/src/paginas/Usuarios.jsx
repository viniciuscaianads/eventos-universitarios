import { useEffect, useState } from 'react';
import { api } from '../api';

export default function Usuarios() {
  const [usuarios, setUsuarios] = useState([]);

  const carregar = () => api('/usuarios').then(setUsuarios);
  useEffect(() => { carregar(); }, []);

  async function mudarPerfil(id, perfil) {
    await api(`/usuarios/${id}/perfil`, { method: 'PUT', body: { perfil } });
    carregar();
  }

  return (
    <>
      <h1>Usuários</h1>
      <table>
        <thead>
          <tr><th>Nome</th><th>E-mail</th><th>Perfil</th></tr>
        </thead>
        <tbody>
          {usuarios.map((u) => (
            <tr key={u.id}>
              <td>{u.nome}</td>
              <td>{u.email}</td>
              <td>
                <select value={u.perfil} onChange={(e) => mudarPerfil(u.id, e.target.value)}>
                  <option value="aluno">Aluno</option>
                  <option value="organizador">Organizador</option>
                  <option value="admin">Administrador</option>
                </select>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
