-- Sistema de Gestão de Eventos Universitários
-- Rode este arquivo no MySQL (Workbench ou terminal) antes de iniciar a API.

DROP DATABASE IF EXISTS eventos_universitarios;
CREATE DATABASE eventos_universitarios;
USE eventos_universitarios;

CREATE TABLE usuarios (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    senha VARCHAR(255) NOT NULL,              -- guardada com bcrypt
    perfil ENUM('aluno', 'organizador', 'admin') NOT NULL DEFAULT 'aluno',
    criado_em DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE eventos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    titulo VARCHAR(150) NOT NULL,
    descricao TEXT,
    local VARCHAR(150),
    data_evento DATETIME NOT NULL,
    carga_horaria INT NOT NULL DEFAULT 2,     -- horas que vão no certificado
    vagas INT NOT NULL,
    banner VARCHAR(255),                      -- nome do arquivo enviado (upload)
    organizador_id INT NOT NULL,
    criado_em DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (organizador_id) REFERENCES usuarios(id)
);

CREATE TABLE inscricoes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    usuario_id INT NOT NULL,
    evento_id INT NOT NULL,
    presente BOOLEAN NOT NULL DEFAULT FALSE,
    data_inscricao DATETIME DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (usuario_id, evento_id),           -- não deixa se inscrever duas vezes
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id),
    FOREIGN KEY (evento_id) REFERENCES eventos(id) ON DELETE CASCADE
);

CREATE TABLE certificados (
    id INT AUTO_INCREMENT PRIMARY KEY,
    inscricao_id INT NOT NULL UNIQUE,
    codigo VARCHAR(20) NOT NULL UNIQUE,       -- código de validação
    emitido_em DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (inscricao_id) REFERENCES inscricoes(id) ON DELETE CASCADE
);

-- Usuários de teste (senha de todos: 123456)
INSERT INTO usuarios (nome, email, senha, perfil) VALUES
('Administrador', 'admin@email.com', '$2b$10$nxn7xn0357NvATLcgcJ6PelyFQ2JNLwMidLM0J.jOtLOi7t6wuW3C', 'admin'),
('Organizador', 'organizador@email.com', '$2b$10$nxn7xn0357NvATLcgcJ6PelyFQ2JNLwMidLM0J.jOtLOi7t6wuW3C', 'organizador'),
('Aluno', 'aluno@email.com', '$2b$10$nxn7xn0357NvATLcgcJ6PelyFQ2JNLwMidLM0J.jOtLOi7t6wuW3C', 'aluno');

INSERT INTO eventos (titulo, descricao, local, data_evento, carga_horaria, vagas, organizador_id) VALUES
('Semana de Tecnologia', 'Palestras sobre desenvolvimento web e IA.', 'Auditório A', '2026-12-15 19:00:00', 4, 50, 2),
('Workshop de Git', 'Aprenda o básico de Git e GitHub na prática.', 'Laboratório 3', '2026-12-18 14:00:00', 2, 2, 2);
