-- Horário de Brasília nas datas dos casos de exemplo
SET time_zone = '-03:00';

-- Apaga na ordem inversa das chaves estrangeiras, para poder importar de novo
DROP TABLE IF EXISTS historico_status;
DROP TABLE IF EXISTS solicitacoes;
DROP TABLE IF EXISTS areas_direito;
DROP TABLE IF EXISTS usuarios;

CREATE TABLE usuarios (
  id INT AUTO_INCREMENT PRIMARY KEY,
  firebase_uid VARCHAR(128) NOT NULL UNIQUE,
  nome VARCHAR(120) NOT NULL,
  email VARCHAR(160) NOT NULL UNIQUE,
  telefone VARCHAR(20),
  perfil ENUM('cliente','atendente') NOT NULL DEFAULT 'cliente',
  criado_em DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE areas_direito (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(80) NOT NULL UNIQUE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE solicitacoes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  cliente_id INT NOT NULL,
  area_id INT NOT NULL,
  responsavel_id INT NULL,
  titulo VARCHAR(150) NOT NULL,
  descricao TEXT NOT NULL,
  urgencia ENUM('baixa','media','alta') NOT NULL DEFAULT 'media',
  status ENUM('aberta','em_analise','aguardando_cliente','agendada','encerrada') NOT NULL DEFAULT 'aberta',
  proximo_passo VARCHAR(255) NULL,
  criado_em DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (cliente_id) REFERENCES usuarios(id),
  FOREIGN KEY (area_id) REFERENCES areas_direito(id),
  FOREIGN KEY (responsavel_id) REFERENCES usuarios(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE historico_status (
  id INT AUTO_INCREMENT PRIMARY KEY,
  solicitacao_id INT NOT NULL,
  status_anterior VARCHAR(30),
  status_novo VARCHAR(30) NOT NULL,
  usuario_id INT NOT NULL,
  observacao VARCHAR(255),
  criado_em DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (solicitacao_id) REFERENCES solicitacoes(id) ON DELETE CASCADE,
  FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT INTO areas_direito (nome) VALUES
  ('Família'), ('Trabalhista'), ('Previdenciário'), ('Consumidor'), ('Cível');

-- Contas de teste: o firebase_uid é o que o Firebase Authentication mostra para cada conta
INSERT INTO usuarios (firebase_uid, nome, email, telefone, perfil) VALUES
  ('1ypgjstYKXdjgZ6iiG5ibvymCNu1', 'Mariana Costa', 'teste@gmail.com', '(33) 99999-0001', 'cliente'),
  ('xK76GZg2leZmMDc7WJ9R9GGv5bB2', 'Paula Reis', 'atendente@gmail.com', '(33) 99999-0002', 'atendente');

-- Casos fictícios para a fila e a lista não abrirem vazias
-- As datas ficam no passado, contadas a partir do dia em que o script roda
INSERT INTO solicitacoes (cliente_id, area_id, responsavel_id, titulo, descricao, urgencia, status, proximo_passo, criado_em) VALUES
  (1, 3, 2, 'Auxílio-doença negado pelo INSS', 'O INSS negou meu auxílio-doença mesmo com o laudo do médico.', 'media', 'encerrada', NULL, DATE_SUB(NOW(), INTERVAL 30 DAY)),
  (1, 1, 2, 'Revisão de pensão alimentícia', 'Meu filho entrou na escola particular e os gastos aumentaram. Quero saber se dá para pedir revisão do valor da pensão.', 'baixa', 'aguardando_cliente', 'Enviar a certidão de nascimento e os comprovantes da escola', DATE_SUB(NOW(), INTERVAL 6 DAY)),
  (1, 2, NULL, 'Rescisão sem pagamento das verbas', 'Fui demitida no fim do mês passado e até hoje não recebi a rescisão.', 'alta', 'aberta', NULL, DATE_SUB(NOW(), INTERVAL 1 DAY));

INSERT INTO historico_status (solicitacao_id, status_anterior, status_novo, usuario_id, observacao, criado_em) VALUES
  (1, 'aberta', 'em_analise', 2, 'Caso assumido. Vamos analisar o laudo.', DATE_SUB(NOW(), INTERVAL 29 DAY)),
  (1, 'em_analise', 'encerrada', 2, 'Recurso protocolado no INSS. Caso encerrado no escritório.', DATE_SUB(NOW(), INTERVAL 20 DAY)),
  (2, 'aberta', 'aguardando_cliente', 2, 'Para pedir a revisão precisamos dos comprovantes dos novos gastos.', DATE_SUB(NOW(), INTERVAL 5 DAY));
