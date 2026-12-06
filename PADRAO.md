# PADRAO.md: o padrão do projeto final

Versão 2, de 05/12/2026. Status: **aguardando confirmação**. Nenhum código do projeto foi escrito.

## 0. Regras gerais

1. Os slides do professor vêm primeiro. Depois, as atividades de `web1` (08, 09, 10 e IntegracaoIA) e o `10_DWI.pdf`.
2. Quando não houver exemplo, usar o jeito mais simples e comum que mantenha esse padrão.
3. O professor vai ler, usar e testar. O código precisa ser curto, fácil de explicar e fácil de rodar.
4. Prazo: 10 dias. Hospedagem: o professor pediu a **Freehostia**, mas o plano grátis dela exige domínio próprio. O site foi publicado no **InfinityFree** (`portalkalus.infinityfreeapp.com`), que tem PHP e MySQL e dá subdomínio grátis.

## 1. Separação de funções (slide "A Regra de Ouro")

O projeto tem **só 3 pastas**: `frontend/` (com `html/`, `css/`, `javascript/` e `imagens/`), `backend/` (com `php/`) e `bd/`. A separação entre processamento e acesso a dados dentro de `backend/php/` aparece no nome dos arquivos.

| Camada | Onde fica | O que faz |
|---|---|---|
| Interface | `frontend/html`, `frontend/css`, `frontend/javascript`, `frontend/imagens` | Telas, estilo e o JavaScript que roda no navegador. Fala com o PHP por `fetch` e com o Firebase pelo SDK. Nunca acessa o MySQL. |
| Processamento | `backend/php/`: `areas.php`, `usuarios.php`, `solicitacoes.php`, `solicitacao.php`, `status.php` | Recebe o pedido, confere quem é o usuário e o perfil dele, chama o acesso a dados e devolve JSON. Não escreve SQL. |
| Acesso a dados | `backend/php/`: `conexao.php`, `dados_usuarios.php`, `dados_solicitacoes.php` | Conexão PDO e funções com o SQL. Não lê `$_GET` nem `$_POST`. |
| Bancos | `bd/` | Script do MySQL e regras do Firestore. |
| Firebase | Direto do JavaScript | Login (Authentication) e chat em tempo real (Firestore), protegidos pelas Security Rules. |

## 2. JavaScript

Segue o slide "A Ponte Frontend-Backend" e as atividades 08 a 10:

- aspas simples, 2 espaços, nomes em português e camelCase;
- arrow function nos `.then`; `function nome()` nas funções da página;
- elementos pegos com `document.getElementById`, eventos com `addEventListener`;
- texto do usuário sempre com `textContent`.

Buscar dados (GET), igual ao slide:

```js
fetch('../../backend/php/solicitacoes.php?uid=' + usuario.uid)
  .then(resp => resp.json())
  .then(dados => {
    // mostra os casos na tabela
    mostrarCasos(dados);
  });
```

Enviar dados (POST), o mesmo formato com `method`, `headers` e `body`:

```js
fetch('../../backend/php/solicitacoes.php', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ uid: usuario.uid, area_id: area, descricao: relato, urgencia: urgencia })
})
  .then(resp => resp.json())
  .then(dados => {
    if (dados.erro) {
      mostrarErro(dados.erro);
      return;
    }
    abrirCaso(dados.id);
  })
  .catch(() => mostrarErro('Sem conexão com o servidor.'));
```

- Caminho relativo (`../../backend/php/...`) em vez de `/api/...` do slide, para funcionar também numa subpasta do XAMPP. O caminho é contado a partir da página HTML (`frontend/html/`), não do arquivo JS.
- O Firebase também é usado com `.then` (`signInWithEmailAndPassword(...).then(...)`) e com `onSnapshot` para o tempo real. Isso responde à pergunta do slide do Firebase: os métodos são assíncronos, então a tela não congela.
- O carregamento pelo CDN (link do enunciado) exige `<script type="module">`. Cada página carrega um único script, que importa o `firebase.js`.

## 3. PHP e PDO

Segue o slide "O Backend (Ex: PHP + PDO)": procedural, sem classes, sem bibliotecas.

`backend/php/conexao.php` (fica fora do Git; no repositório vai o `conexao.exemplo.php` sem a senha):

```php
<?php
$pdo = new PDO("mysql:host=localhost;dbname=kalus;charset=utf8mb4", "root", "");
$pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
```

`backend/php/dados_solicitacoes.php` (só SQL, em funções):

```php
<?php
function listarCasosDoCliente($pdo, $clienteId) {
    $stmt = $pdo->prepare("SELECT s.id, s.titulo, s.status, a.nome AS area
                             FROM solicitacoes s
                             JOIN areas_direito a ON a.id = s.area_id
                            WHERE s.cliente_id = ?
                         ORDER BY s.criado_em DESC");
    $stmt->execute([$clienteId]);
    return $stmt->fetchAll(PDO::FETCH_ASSOC);
}
```

`backend/php/solicitacoes.php` (recebe, confere e responde):

```php
<?php
require 'conexao.php';
require 'dados_usuarios.php';
require 'dados_solicitacoes.php';

header('Content-Type: application/json');

$usuario = buscarUsuarioPorUid($pdo, $_GET['uid'] ?? '');
if (!$usuario) {
    http_response_code(401);
    echo json_encode(['erro' => 'Faça login novamente.']);
    exit;
}

echo json_encode(listarCasosDoCliente($pdo, $usuario['id']));
```

- **Diferença em relação ao slide:** o slide usa `query()`. Aqui, toda consulta com valor vindo do usuário usa `prepare()` com `?` e `execute([...])`, para evitar SQL injection. Isso também elimina o problema dos parâmetros nomeados repetidos do `Plataforma.md`.
- **Sucesso:** devolve os dados direto, como no slide.
- **Erro:** `{"erro": "mensagem"}` com o código HTTP certo (400, 401, 403 ou 404).
- **Entrada:** no POST, `json_decode(file_get_contents('php://input'), true)`; no GET, `$_GET`.
- PHP escrito para funcionar da versão 7 em diante, para rodar em qualquer hospedagem grátis.

## 4. Como o PHP sabe quem é o usuário

As hospedagens grátis (Freehostia e InfinityFree), segundo análises de hospedagem, bloqueiam conexões de saída. Sem isso, o PHP não consegue buscar no Google as chaves que conferem o token do Firebase.

Por isso o caminho mais simples é este:

- o JavaScript manda o `uid` do usuário logado no Firebase;
- o PHP procura esse `uid` na tabela `usuarios` e confere o `perfil` antes de qualquer ação de atendente;
- o front nunca decide permissão.

A limitação fica escrita no README e é dita na apresentação: quem mexer no navegador pode enviar o `uid` de outra pessoa. A correção seria validar o token do Firebase num servidor que permita conexões de saída.

## 5. Firestore e Security Rules

Só uma coleção: `chats/{idDaSolicitacao}/mensagens`. Cada mensagem tem `autorUid`, `autorNome`, `texto` e `enviadoEm`.

As regras respondem à pergunta do slide ("o que impede apagar o banco inteiro?"): só quem está logado lê; cada um só escreve em nome próprio; ninguém edita nem apaga; nada fora do chat é acessível.

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /chats/{chatId}/mensagens/{msgId} {
      allow read: if request.auth != null;
      allow create: if request.auth != null
        && request.resource.data.autorUid == request.auth.uid
        && request.resource.data.texto is string
        && request.resource.data.texto.size() <= 1000;
    }
  }
}
```

Uma cópia fica no arquivo `bd/firestore.rules`, para o professor ler. O aviso de mudança de situação é uma mensagem automática que o painel grava no chat ("Sua solicitação nº 12 passou para Em análise").

## 6. Escopo

| Requisito | Quem | Banco |
|---|---|---|
| Criar conta e entrar | Todos | Firebase Auth e tabela `usuarios` |
| Abrir solicitação (área, relato e urgência) | Cliente | MySQL |
| Ver os próprios casos, a situação, o próximo passo e o histórico | Cliente | MySQL |
| Fila com filtros por situação, área e urgência | Atendente | MySQL |
| Assumir e mudar a situação com observação, gravando o histórico numa transação | Atendente | MySQL |
| Chat em tempo real por caso, com aviso automático de mudança | Todos | Firestore |

Fora: perguntas frequentes, indicadores, envio de arquivos, "Esqueci a senha", online e "visto há", respostas prontas, textura de fundo e versões extras da logo.

## 7. Banco MySQL

Quatro tabelas do `Plataforma.md` (seção 6.2), sem a tabela `faq`: `usuarios`, `areas_direito`, `solicitacoes` e `historico_status`, com as chaves estrangeiras.

Tudo num único arquivo, `bd/banco.sql`, com a estrutura e os dados iniciais:
- as 5 áreas;
- 2 usuários de teste (cliente e atendente);
- 3 solicitações fictícias, para a fila e a lista de casos não abrirem vazias.

## 8. Estrutura

```
AtividadeFinal-ProjetoKamillyOliveira/
├── index.html                     só redireciona para frontend/html/index.html
├── README.md
├── frontend/
│   ├── html/
│   │   ├── index.html             entrar e criar conta
│   │   ├── cliente.html           casos, nova solicitação, detalhe e chat
│   │   └── painel.html            fila, filtros, mudar situação e chat
│   ├── css/
│   │   └── style.css              variáveis e classes do Design.md
│   ├── javascript/
│   │   ├── firebase.js            configuração, Auth e Firestore
│   │   ├── comum.js               nomes das situações, datas, linha de situação e histórico
│   │   ├── conversa.js            ouvir e enviar mensagens do chat (o InfinityFree bloqueia endereços com "chat")
│   │   ├── entrar.js
│   │   ├── cliente.js
│   │   └── painel.js
│   └── imagens/
│       ├── logo.png               logo completa, fundo transparente
│       ├── logo-negativa.png      para as faixas pretas
│       └── logo-nome.png          só a palavra KALUS, para o cabeçalho
├── backend/
│   └── php/
│       ├── conexao.php            fora do Git
│       ├── conexao.exemplo.php
│       ├── resposta.php           responderErro: código HTTP e {"erro": "..."}
│       ├── dados_usuarios.php     acesso a dados
│       ├── dados_solicitacoes.php acesso a dados
│       ├── areas.php              GET lista as áreas (também é a rota de teste)
│       ├── usuarios.php           POST cria o usuário, GET devolve nome e perfil
│       ├── solicitacoes.php       GET lista (cliente: as suas; atendente: a fila), POST cria
│       ├── solicitacao.php        GET detalhe com histórico
│       └── status.php             POST muda a situação (só atendente)
└── bd/
    ├── banco.sql              estrutura e dados iniciais do MySQL
    └── firestore.rules        regras de segurança do Firestore
```

## 9. Visual

Fica do `Design.md`:
- as variáveis de cor e as duas fontes;
- cantos retos, filetes no lugar de sombras e um único botão dourado por tela;
- a tabela, as marcas de situação e os balões do chat;
- layout responsivo.

Simplificações:
- sem a textura de fundo;
- a logo tem 3 versões geradas do arquivo original: completa, negativa (para a faixa preta) e só a palavra (cabeçalho);
- as cores das telas de referência que estão fora da paleta são trocadas pela variável mais próxima;
- uma exceção: `--preto-apagado` (`#A9A397`, tirada das telas de referência), usada nos rótulos sobre a faixa preta. A cor `--apagado` ali teria contraste abaixo de 4.5:1, e o Design.md exige esse mínimo.

## 10. Para o professor testar

O README traz:
- o link do site no InfinityFree;
- as contas de teste (cliente e atendente, com senha);
- um roteiro de 2 minutos: entrar como cliente e abrir um caso; numa janela anônima, entrar como atendente, assumir o caso e mudar a situação; ver a mensagem chegar na hora;
- como rodar no XAMPP: importar `bd/banco.sql`, copiar `backend/php/conexao.exemplo.php` para `backend/php/conexao.php` e abrir `localhost`.

## 11. Publicação no InfinityFree

- **Por que não a Freehostia:** o plano grátis dela exige um domínio próprio; não há subdomínio grátis.
- **Site:** `https://portalkalus.infinityfreeapp.com` (conta `if0_43623953`), arquivos em `htdocs`.
- **Banco:** `if0_43623953_kalus` em `sql205.infinityfree.com`, criado pelo painel e preenchido com o `bd/banco.sql` pelo phpMyAdmin.
- **Conexão:** o `conexao.php` do servidor tem os dados desse banco e fica só no servidor, fora do Git.
- **Firebase:** o domínio do site está na lista de domínios autorizados do Authentication.

## 12. Decisões fechadas

- Padrão: slides do professor, depois as atividades de `web1`.
- Só 3 pastas: `frontend/` (html, css, javascript e imagens), `backend/` (php) e `bd/`.
- Logo: 3 versões geradas a partir do arquivo original (principal, negativa e só a palavra), com fundo transparente e menos de 70 KB cada.
- Commit e push ficam com você; eu só sugiro a mensagem e os comandos.
- Portal de presente para a Kamilly, que está se formando e não tem escritório: todos os dados são fictícios.
- Comentários curtos em português onde o código não for óbvio, como nos slides e no AGENTS.md.
- Situação "Aguardando você" aparece na etapa "Em análise" da linha de situação.
- Responsável é sempre o atendente logado ("Assumir e salvar").
- Urgência: Pode esperar = baixa, Esta semana = média, Hoje = alta.
- Filtro "Em aberto" = todas as situações menos encerrada.
- A observação do histórico aparece para o cliente.
- Formulário do atendente ganha o campo "Próximo passo".
- Commits em português, um por etapa, sem linha de coautoria.
