// Funções para conversar com a API (manda o token JWT automaticamente)
export const API_URL = 'http://localhost:3001';

export function usuarioLogado() {
  return JSON.parse(localStorage.getItem('usuario') || 'null');
}

export function sair() {
  localStorage.removeItem('token');
  localStorage.removeItem('usuario');
}

export async function api(caminho, opcoes = {}) {
  const token = localStorage.getItem('token');
  const headers = { ...(opcoes.headers || {}) };
  if (token) headers.Authorization = `Bearer ${token}`;

  // FormData (upload) não pode ter Content-Type manual
  let body = opcoes.body;
  if (body && !(body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
    body = JSON.stringify(body);
  }

  const resposta = await fetch(API_URL + '/api' + caminho, { ...opcoes, headers, body });
  const dados = await resposta.json().catch(() => ({}));

  if (resposta.status === 401 && token) {
    sair();
    window.location.href = '/login';
  }
  if (!resposta.ok) throw new Error(dados.erro || 'Erro na requisição');
  return dados;
}

// Baixa um arquivo protegido (ex.: relatório CSV)
export async function baixar(caminho, nomeArquivo) {
  const resposta = await fetch(API_URL + '/api' + caminho, {
    headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
  });
  const blob = await resposta.blob();
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = nomeArquivo;
  link.click();
}

export const formatarData = (d) =>
  new Date(d).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' });
