# Plataforma: Portal do Cliente KALUS

KALUS Escritório de Advocacia. Portal do cliente desenvolvido como atividade final da disciplina Web 1.

Documento do projeto da atividade final "Desenvolvimento de Aplicação Web com Integração a Dois Bancos de Dados". Descreve o produto, os requisitos, a arquitetura, os dois bancos, a API, a segurança e a entrega. O visual está no `Design.md`.

## 1. Visão geral

### 1.1 Problema

Escritórios pequenos atendem pelo telefone e pelo WhatsApp. As atendentes passam boa parte do dia respondendo às mesmas perguntas ("como está o meu processo?", "que documentos preciso levar?"), e o primeiro contato chega desorganizado, sem área, sem urgência e sem histórico.

### 1.2 Solução

Um portal web onde o cliente:

1. pesquisa a dúvida numa base de respostas antes de chamar alguém;
2. abre uma solicitação estruturada (área do direito, relato e urgência) quando a resposta não resolve;
3. acompanha a situação do caso e o próximo passo sem precisar ligar;
4. conversa com o escritório num chat ligado àquele caso.

A equipe tem um painel para ver a fila, filtrar, assumir casos, mudar a situação e responder.

### 1.3 Perfis

| Perfil | O que faz |
|---|---|
| Cliente | Cria conta, pesquisa no FAQ, abre solicitação, acompanha a situação, conversa no chat |
| Atendente | Vê a fila e os indicadores, filtra, assume casos, muda a situação com observação, responde no chat |

O perfil fica no MySQL. Todo cadastro feito pelo site nasce como cliente; o perfil de atendente é definido direto no banco.

### 1.4 Fora do escopo

Envio de arquivos, pagamentos, agenda integrada, assinatura digital e o agente de IA. A seção 13 mostra como cada um pode entrar depois.

## 2. Requisitos funcionais

| Código | Requisito | Perfil | Banco |
|---|---|---|---|
| RF01 | Cadastro e login com e-mail e senha | Todos | Firebase Auth |
| RF02 | Busca no FAQ por palavra-chave, com filtro por área | Cliente | MySQL |
| RF03 | Abrir solicitação com área, relato e urgência | Cliente | MySQL |
| RF04 | Listar as próprias solicitações e ver o histórico de cada uma | Cliente | MySQL |
| RF05 | Fila com filtros por situação, área, urgência e texto | Atendente | MySQL |
| RF06 | Assumir caso e alterar a situação com observação, gravando o histórico | Atendente | MySQL |
| RF07 | Indicadores da fila | Atendente | MySQL |
| RF08 | Chat em tempo real por solicitação | Todos | Firestore |
| RF09 | Notificação em tempo real de mudança de situação | Cliente | Firestore |

Prioridade se faltar tempo: RF01, RF03, RF04, RF05, RF06 e RF08 são o núcleo. RF07, RF09 e RF02, nessa ordem, são os primeiros a cortar.

## 3. Requisitos não funcionais

- Interface em HTML5, CSS3 e JavaScript puro, sem framework.
- Comunicação com o PHP por AJAX usando `fetch()`, sem recarregar a página.
- Firebase acessado somente pelo JavaScript do navegador, sem PHP no meio.
- MySQL acessado somente pelo PHP, por PDO, com prepared statements.
- Separação entre interface (`/`), processamento das requisições (`/api`) e acesso a dados (`/src`).
- Respostas da API sempre em JSON.
- Funciona no celular (layout responsivo) e atende contraste e área de toque mínimos do `Design.md`.
- Publicado em hospedagem gratuita (InfinityFree) e com código no GitHub.

## 4. Os dois bancos (item 4 do enunciado)

### 4.1 O que fica no Firebase

- **Firebase Authentication:** contas de usuário (e-mail e senha) e sessão.
- **Cloud Firestore:**
  - mensagens do chat de cada solicitação;
  - notificações de mudança de situação para cada cliente.

### 4.2 O que fica no MySQL

- Usuários com perfil e dados de contato, ligados ao Firebase pelo `firebase_uid`.
- Áreas do direito.
- Solicitações (cliente, área, responsável, relato, urgência, situação, datas).
- Histórico de mudanças de situação.
- Base de respostas (FAQ).

### 4.3 Por que dois bancos

Os dados do sistema têm duas naturezas diferentes, e cada banco é bom numa delas.

- **Tempo real:** chat e notificações precisam aparecer na tela de outra pessoa no instante em que acontecem. O Firestore entrega isso nativamente com `onSnapshot`. Fazer o mesmo só com PHP exigiria perguntar ao servidor a cada poucos segundos (polling) ou manter WebSocket, e a hospedagem gratuita não suporta WebSocket.
- **Dados estruturados:** solicitação, cliente, área, responsável e histórico se relacionam entre si. Eles alimentam filtros e relatórios ("abertas por área", "tempo médio até a primeira resposta") que pedem JOIN, COUNT, AVG, chaves estrangeiras e transações. Isso é o ponto forte de um banco relacional e ponto fraco do Firestore.

### 4.4 Como cada banco contribui

| Funcionalidade | Firebase | MySQL |
|---|---|---|
| Login | Autentica e mantém a sessão | Guarda perfil e contato |
| Abrir solicitação | Cria a conversa do caso | Grava a solicitação |
| Acompanhar | Mostra avisos e mensagens ao vivo | Fornece situação, próximo passo e histórico |
| Atender | Avisa o cliente e entrega as mensagens | Registra responsável, situação e histórico em transação |
| FAQ e indicadores | Não participa | Busca FULLTEXT e consultas agregadas |

### 4.5 Como as partes se comunicam

```
Navegador (HTML, CSS, JS)
 ├── Firebase SDK ──────────────► Firebase Auth e Cloud Firestore
 │       (login, chat, notificações, direto do JS)
 │
 └── fetch() com JSON ──────────► PHP em /api
         (token do Firebase          │
          no cabeçalho)               └── /src (repositórios) ── PDO ──► MySQL
```

Pontos de ligação entre os bancos:

- O `uid` do Firebase Auth é gravado em `usuarios.firebase_uid`. Toda chamada ao PHP leva o token do usuário, e o PHP descobre quem é pelo `uid`.
- O `id` da solicitação no MySQL é o identificador da conversa no Firestore: `chats/{id}`.
- Quando o PHP confirma uma mudança de situação, o JavaScript grava a notificação no Firestore para o `uid` do cliente.

## 5. Arquitetura e pastas

```
/htdocs
├── index.html              entrar e criar conta
├── cliente.html            área do cliente
├── painel.html             painel do atendente
├── marca/                  arquivos da logo (ver Design.md, seção 13)
├── assets/
│   ├── css/style.css       variáveis e componentes do Design.md
│   ├── img/grao.png        textura de fundo
│   └── js/
│       ├── firebase.js     inicialização, Auth e Firestore
│       ├── api.js          wrapper do fetch() com token e tratamento de erro
│       ├── auth.js         login, cadastro, sair e redirecionamento por perfil
│       ├── chat.js         escuta e envio de mensagens
│       ├── notificacoes.js escuta de avisos
│       ├── cliente.js      telas do cliente
│       └── painel.js       telas do atendente
├── api/                    recebe, valida e responde JSON
│   ├── usuarios.php
│   ├── me.php
│   ├── faq.php
│   ├── solicitacoes.php
│   ├── solicitacao.php
│   ├── status.php
│   └── indicadores.php
├── src/                    acesso a dados
│   ├── Database.php        conexão PDO única
│   ├── Auth.php            validação do token e carga do usuário
│   ├── Resposta.php        saída JSON padronizada
│   ├── UsuarioRepository.php
│   ├── SolicitacaoRepository.php
│   └── FaqRepository.php
├── config/
│   ├── config.php          credenciais (fora do GitHub)
│   └── config.exemplo.php  modelo sem senhas (vai para o GitHub)
├── vendor/                 biblioteca de JWT (enviada junto, sem Composer no servidor)
└── sql/
    ├── schema.sql
    └── seed.sql
```

Regra de responsabilidade: arquivos em `/api` não escrevem SQL, só chamam os repositórios. Arquivos em `/src` não leem `$_GET` nem `$_POST`.

## 6. Modelagem do MySQL

### 6.1 Diagrama

```
usuarios 1 ──── N solicitacoes (cliente_id)
usuarios 1 ──── N solicitacoes (responsavel_id, opcional)
areas_direito 1 ── N solicitacoes
areas_direito 1 ── N faq
solicitacoes 1 ─── N historico_status
usuarios 1 ──── N historico_status (quem alterou)
```

### 6.2 Script

```sql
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
  status ENUM('aberta','em_analise','aguardando_cliente','agendada','encerrada')
         NOT NULL DEFAULT 'aberta',
  proximo_passo VARCHAR(255) NULL,
  primeira_resposta_em DATETIME NULL,
  criado_em DATETIME DEFAULT CURRENT_TIMESTAMP,
  atualizado_em DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (cliente_id) REFERENCES usuarios(id),
  FOREIGN KEY (area_id) REFERENCES areas_direito(id),
  FOREIGN KEY (responsavel_id) REFERENCES usuarios(id),
  INDEX idx_status_urgencia (status, urgencia, criado_em)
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

CREATE TABLE faq (
  id INT AUTO_INCREMENT PRIMARY KEY,
  area_id INT NULL,
  pergunta VARCHAR(255) NOT NULL,
  resposta TEXT NOT NULL,
  util_sim INT NOT NULL DEFAULT 0,
  util_nao INT NOT NULL DEFAULT 0,
  FULLTEXT KEY ft_faq (pergunta, resposta),
  FOREIGN KEY (area_id) REFERENCES areas_direito(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
```

### 6.3 Dados iniciais (`seed.sql`)

```sql
INSERT INTO areas_direito (nome) VALUES
 ('Família'), ('Trabalhista'), ('Previdenciário'), ('Consumidor'), ('Cível');
```

Perguntas do FAQ: levantar com a equipe do escritório as 15 a 20 dúvidas que mais chegam por telefone e WhatsApp. Para a apresentação, dados fictícios bastam.

Para criar um atendente: cadastre a conta pelo site e depois rode `UPDATE usuarios SET perfil = 'atendente' WHERE email = '...';`.

### 6.4 Decisões que valem explicar

- **`historico_status`:** registra quem mudou o quê e quando. Em escritório isso tem valor real e alimenta a linha do tempo do cliente.
- **Mudança de situação em transação:** `UPDATE solicitacoes` e `INSERT historico_status` são gravados juntos ou nenhum dos dois.
- **`FULLTEXT` no FAQ:** permite busca por relevância com `MATCH ... AGAINST`, melhor que `LIKE '%termo%'`. Observação: o MySQL ignora palavras com menos de 3 ou 4 caracteres, dependendo da configuração. Para termos curtos, a API cai num `LIKE` de reserva.
- **`primeira_resposta_em`:** preenchida na primeira mudança feita por um atendente; é a base do indicador de tempo médio.
- **`utf8mb4`:** aceita qualquer caractere, inclusive acentos.

## 7. Estrutura do Firestore

```
chats/{solicitacaoId}
  participantes: [uidCliente, uidAtendente]
  ultimaMensagem: string
  atualizadoEm: timestamp
  mensagens/{autoId}
    autorUid: string
    autorNome: string
    texto: string
    enviadoEm: serverTimestamp

notificacoes/{uidDestino}/itens/{autoId}
  solicitacaoId: number
  tipo: "status"
  texto: string
  autorUid: string
  lida: boolean
  criadoEm: serverTimestamp
```

### 7.1 Regras de segurança

```
rules_version = '2';
service cloud.firestore {
  match /databases/{db}/documents {

    function participa(chatId) {
      return request.auth.uid in
        get(/databases/$(db)/documents/chats/$(chatId)).data.participantes;
    }

    match /chats/{chatId} {
      allow read: if request.auth != null && request.auth.uid in resource.data.participantes;
      allow create: if request.auth != null
        && request.auth.uid in request.resource.data.participantes;
      allow update: if request.auth != null && request.auth.uid in resource.data.participantes;

      match /mensagens/{msgId} {
        allow read: if request.auth != null && participa(chatId);
        allow create: if request.auth != null && participa(chatId)
          && request.resource.data.autorUid == request.auth.uid
          && request.resource.data.texto is string
          && request.resource.data.texto.size() <= 2000;
      }
    }

    match /notificacoes/{uid}/itens/{id} {
      allow read: if request.auth != null && request.auth.uid == uid;
      allow update: if request.auth != null && request.auth.uid == uid
        && request.resource.data.diff(resource.data).affectedKeys().hasOnly(['lida']);
      allow create: if request.auth != null
        && request.resource.data.autorUid == request.auth.uid;
    }
  }
}
```

Limitação conhecida: a regra de `update` em `chats` deixa qualquer participante alterar a lista de participantes, e qualquer usuário logado pode criar uma notificação para outro. O jeito certo é dar ao atendente uma *custom claim* (`perfil: atendente`), mas isso exige o Admin SDK num servidor com acesso à internet, o que a hospedagem gratuita pode bloquear. Para a atividade, a limitação é declarada na apresentação.

Nunca publicar com as regras de modo de teste (`allow read, write: if true`).

## 8. API em PHP

### 8.1 Padrão

- Todas as rotas recebem e devolvem JSON (`Content-Type: application/json; charset=utf-8`).
- Todas, exceto `faq.php`, exigem o cabeçalho `Authorization: Bearer <token do Firebase>`.
- Resposta de sucesso: `{"ok": true, "data": ...}`.
- Resposta de erro: `{"ok": false, "erro": "mensagem legível"}`, com o código HTTP correspondente (400 dado inválido, 401 sem login, 403 sem permissão, 404 não encontrado, 500 erro interno).

### 8.2 Rotas

| Rota | Método | Perfil | Entrada | Saída |
|---|---|---|---|---|
| `api/usuarios.php` | POST | Logado | `nome`, `telefone` | Usuário criado ou atualizado a partir do token |
| `api/me.php` | GET | Logado | — | `id`, `nome`, `perfil` |
| `api/faq.php` | GET | Público | `q`, `area_id` | Lista de perguntas e respostas |
| `api/faq.php` | POST | Logado | `id`, `util` (sim ou nao) | Contador atualizado |
| `api/solicitacoes.php` | GET | Logado | `status`, `area_id`, `urgencia`, `q` | Cliente recebe só as suas; atendente recebe a fila |
| `api/solicitacoes.php` | POST | Cliente | `area_id`, `descricao`, `urgencia`, `titulo` (opcional) | `id` da solicitação |
| `api/solicitacao.php` | GET | Logado | `id` | Detalhe com histórico e `uid` dos participantes |
| `api/status.php` | POST | Atendente | `solicitacao_id`, `status`, `responsavel_id`, `observacao`, `proximo_passo` | Situação nova e `uid` do cliente |
| `api/indicadores.php` | GET | Atendente | — | Abertas, sem responsável, aguardando cliente, tempo médio |

Se o cliente não informar título, o PHP usa as primeiras palavras do relato (até 80 caracteres, cortando na última palavra inteira).

### 8.3 Exemplos de consulta

Fila com filtros (repositório de solicitações):

```php
$sql = "SELECT s.id, s.titulo, s.urgencia, s.status, s.criado_em,
               a.nome AS area, c.nome AS cliente, r.nome AS responsavel
          FROM solicitacoes s
          JOIN areas_direito a ON a.id = s.area_id
          JOIN usuarios c ON c.id = s.cliente_id
     LEFT JOIN usuarios r ON r.id = s.responsavel_id
         WHERE (:status = '' OR s.status = :status)
           AND (:area = 0 OR s.area_id = :area)
           AND (:urg = '' OR s.urgencia = :urg)
           AND (:q = '' OR s.titulo LIKE :qlike OR c.nome LIKE :qlike OR s.id = :qid)
      ORDER BY FIELD(s.urgencia,'alta','media','baixa'), s.criado_em";
```

Mudança de situação em transação:

```php
$pdo->beginTransaction();
try {
    $atual = $pdo->prepare("SELECT status, primeira_resposta_em FROM solicitacoes WHERE id = ? FOR UPDATE");
    $atual->execute([$id]);
    $linha = $atual->fetch();
    if (!$linha) { throw new RuntimeException('Solicitação não encontrada'); }

    $pdo->prepare("UPDATE solicitacoes
                      SET status = ?, responsavel_id = ?, proximo_passo = ?,
                          primeira_resposta_em = COALESCE(primeira_resposta_em, NOW())
                    WHERE id = ?")
        ->execute([$novo, $responsavelId, $proximoPasso, $id]);

    $pdo->prepare("INSERT INTO historico_status
                     (solicitacao_id, status_anterior, status_novo, usuario_id, observacao)
                   VALUES (?, ?, ?, ?, ?)")
        ->execute([$id, $linha['status'], $novo, $usuarioId, $observacao]);

    $pdo->commit();
} catch (Throwable $e) {
    $pdo->rollBack();
    throw $e;
}
```

Busca no FAQ:

```php
$sql = "SELECT id, pergunta, resposta,
               MATCH(pergunta, resposta) AGAINST (:q IN NATURAL LANGUAGE MODE) AS relevancia
          FROM faq
         WHERE MATCH(pergunta, resposta) AGAINST (:q IN NATURAL LANGUAGE MODE)
           AND (:area = 0 OR area_id = :area)
      ORDER BY relevancia DESC
         LIMIT 5";
```

### 8.4 Conexão PDO

```php
$pdo = new PDO(
    "mysql:host={$cfg['db_host']};dbname={$cfg['db_nome']};charset=utf8mb4",
    $cfg['db_usuario'],
    $cfg['db_senha'],
    [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES => false,
    ]
);
```

Com `ATTR_EMULATE_PREPARES` desligado, um mesmo nome de parâmetro não pode aparecer duas vezes na consulta. Nos exemplos acima, ou se liga a emulação ou se usam nomes distintos (`:status1`, `:status2`).

## 9. Fluxos principais

### 9.1 Cadastro

1. O JS chama `createUserWithEmailAndPassword`.
2. Com o usuário criado, o JS pega o token (`user.getIdToken()`) e chama `POST api/usuarios.php` com nome e telefone.
3. O PHP valida o token, lê o `uid` e o e-mail de dentro dele e grava o usuário como cliente.
4. O JS chama `api/me.php` e redireciona para `cliente.html`.

### 9.2 Login

1. `signInWithEmailAndPassword`.
2. `api/me.php` devolve o perfil.
3. Cliente vai para `cliente.html`; atendente vai para `painel.html`.
4. Cada página checa o perfil de novo ao abrir e volta para `index.html` se não bater.

### 9.3 Abrir solicitação

1. Enquanto o cliente digita o relato, o JS chama `api/faq.php?q=` (com espera de 400ms após a última tecla) e mostra "Talvez isso já responda".
2. Ao enviar, `POST api/solicitacoes.php` grava e devolve o `id`.
3. O JS cria `chats/{id}` no Firestore com `participantes: [uidCliente]` e mostra a tela de acompanhamento.

### 9.4 Atendente muda a situação

1. O painel chama `POST api/status.php`.
2. O PHP confere se o usuário é atendente e executa a transação.
3. Na resposta de sucesso, o JS:
   - grava em `notificacoes/{uidCliente}/itens` o texto "Sua solicitação nº X passou para Y";
   - adiciona o próprio `uid` em `chats/{id}.participantes` com `arrayUnion`, se ainda não estiver lá.
4. O navegador do cliente, que escuta com `onSnapshot`, mostra a faixa "Agora" e recarrega o detalhe pela API.

### 9.5 Chat

1. Ao abrir um caso, o JS escuta `chats/{id}/mensagens` ordenado por `enviadoEm`.
2. Enviar grava um documento com `addDoc` e atualiza `ultimaMensagem` no documento do chat.
3. O texto é inserido na página com `textContent`, nunca com `innerHTML`.

## 10. Segurança

- **Identidade no PHP:** o PHP não confia em `uid` enviado no corpo da requisição. Ele valida o token do Firebase (JWT assinado pelo Google) com a biblioteca `firebase/php-jwt`, conferindo assinatura, emissor (`https://securetoken.google.com/<id-do-projeto>`), público (`<id-do-projeto>`) e validade. As chaves públicas ficam em `https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com`.
- **Risco da hospedagem:** se o InfinityFree bloquear requisições de saída do PHP, o servidor não consegue baixar essas chaves. Testar no primeiro dia. Plano B: salvar as chaves num arquivo e atualizar manualmente; plano C: aceitar o `uid` enviado pelo front e declarar a limitação na apresentação.
- **Perfil:** toda rota de atendente confere `perfil = 'atendente'` no MySQL. O front nunca decide permissão.
- **Cliente só vê o que é dele:** consultas de cliente sempre filtram por `cliente_id` do usuário do token.
- **SQL:** só prepared statements; nenhum valor concatenado em SQL.
- **XSS:** todo texto vindo de usuário vai para a página com `textContent`.
- **Credenciais:** `config/config.php` fica no `.gitignore`. A configuração web do Firebase (apiKey e afins) não é segredo; a proteção vem das regras do Firestore e da lista de domínios autorizados no Firebase Auth.
- **Dados reais:** a versão da faculdade usa só dados fictícios. Uma versão para o escritório precisaria de hospedagem com HTTPS próprio, backup, política de privacidade e adequação à LGPD, porque dados de caso jurídico são sensíveis.

## 11. Publicação

### 11.1 Firebase

1. Criar o projeto no console do Firebase e registrar um app Web.
2. Ativar Authentication com o provedor E-mail/senha.
3. Criar o banco Cloud Firestore e publicar as regras da seção 7.1.
4. Em Authentication, adicionar o domínio do InfinityFree à lista de domínios autorizados.
5. Carregar o SDK pelo CDN seguindo a documentação indicada no enunciado (https://firebase.google.com/docs/web/alt-setup?hl=pt), usando a versão que a página mostrar.
6. Usar só Auth e Firestore, que funcionam no plano gratuito (Spark). O Cloud Storage não entra porque projetos novos precisam do plano pago para usá-lo.

### 11.2 InfinityFree

1. Criar a conta e o site.
2. Criar o banco MySQL no painel e anotar host, nome, usuário e senha. O host não é `localhost`; ele aparece no painel.
3. Rodar `schema.sql` e `seed.sql` pelo phpMyAdmin.
4. Enviar os arquivos para `htdocs` pelo gerenciador de arquivos ou FTP, incluindo a pasta `vendor`.
5. Criar `config/config.php` direto no servidor.
6. Fazer o `fetch()` sempre para o mesmo domínio do site. O InfinityFree tem uma proteção contra robôs que costuma bloquear chamadas vindas de outros domínios.

### 11.3 GitHub

- Repositório com todo o código, `config.exemplo.php` no lugar das credenciais e `sql/` com o banco.
- `README.md` com a descrição, o link do site, como rodar localmente (XAMPP) e um resumo da seção 4.

## 12. Ordem de execução

1. Banco MySQL criado, `Database.php` funcionando e uma rota de teste devolvendo JSON.
2. Projeto Firebase, login e cadastro funcionando, `usuarios.php` e `me.php`.
3. Validação do token no PHP testada no InfinityFree (seção 10).
4. RF03 e RF04: cliente abre e acompanha solicitações.
5. RF05 e RF06: fila, filtros e mudança de situação com transação.
6. RF08 e RF09: chat e notificações.
7. RF02 e RF07: FAQ e indicadores.
8. Aplicar o `Design.md`, revisar no celular, publicar as regras do Firestore.
9. Publicar, testar em duas contas e gravar o vídeo.

## 13. Evolução depois da faculdade

- **Envio de documentos:** upload pelo PHP para uma pasta do servidor, com o caminho salvo numa tabela `documentos` no MySQL.
- **Agente de IA:** responder dúvidas gerais usando a tabela `faq` como base. A análise de cada caso continua com um advogado, como exige o Provimento 205/2021 da OAB.
- **Agenda:** sugerir horários de consulta quando a situação passar para "Agendada".
- **Indicadores:** acompanhar a taxa de "Isso resolveu? Sim" do FAQ para saber quantos contatos o portal está evitando.

## 14. Roteiro do vídeo (2 a 3 minutos)

1. Mostrar o site publicado e o repositório no GitHub (10 s).
2. Criar a conta de cliente e entrar (20 s).
3. Pesquisar no FAQ, não achar a resposta e abrir uma solicitação (30 s).
4. Em outra janela, entrar como atendente: a solicitação aparece na fila; filtrar por urgência (20 s).
5. Assumir e mudar a situação: o aviso aparece na hora na janela do cliente (20 s).
6. Trocar mensagens no chat entre as duas janelas (20 s).
7. Mostrar no phpMyAdmin as tabelas e o histórico gravado, e no console do Firebase as mensagens e as notificações (30 s).
8. Mostrar no DevTools, aba Rede, as chamadas `fetch` para o PHP com resposta JSON, provando o AJAX (10 s).
