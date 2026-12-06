# Portal do Cliente KALUS

Atividade final de Desenvolvimento Web I (IFMG). Portal para um escritório de advocacia: o cliente abre uma solicitação, acompanha a situação do caso e conversa com a equipe; o atendente vê a fila, assume os casos, muda a situação e responde.

O portal foi feito para a Kamilly Oliveira, que está se formando em Direito. O escritório ainda não existe: nomes, telefones, endereço e casos são fictícios.

## Site publicado

**Link:** https://portalkalus.infinityfreeapp.com

Hospedado no InfinityFree. O professor indicou a Freehostia, mas o plano grátis dela exige um domínio próprio e não oferece subdomínio grátis; o InfinityFree tem o mesmo tipo de servidor (PHP e MySQL) e dá o subdomínio.

## Contas de teste

| Perfil | E-mail | Senha |
|---|---|---|
| Cliente (Mariana Costa) | `teste@gmail.com` | _(a preencher)_ |
| Atendente (Paula Reis) | `atendente@gmail.com` | _(a mesma da cliente)_ |

Também é possível criar uma conta nova na aba "Criar conta". Toda conta nova entra como cliente.

## Roteiro de teste (2 minutos)

1. Entre como **cliente**. A tela começa pelo caso que espera uma resposta dela (nº 002).
2. Em "Nova solicitação", escolha a área, escreva o relato, marque a urgência e clique em **Enviar ao escritório**. O caso novo aparece em "Seus casos".
3. Numa **janela anônima**, entre como **atendente**. O caso novo está na fila. Teste os filtros (urgência "Hoje", situação, área ou a busca pelo número).
4. Abra o caso, escolha a nova situação, escreva o próximo passo e uma observação e clique em **Assumir e salvar**.
5. Volte à janela da cliente: o aviso "Sua solicitação nº … passou para …" chega no chat sem recarregar a página. Ao abrir o caso de novo, a situação, o responsável e o histórico já estão atualizados.
6. Troque mensagens entre as duas janelas pelo chat.

## Como o enunciado foi atendido

| Requisito | Onde está |
|---|---|
| HTML, CSS e JavaScript na interface | `frontend/html`, `frontend/css/style.css` e `frontend/javascript` |
| Firebase usado direto pelo JavaScript | Login em `entrar.js` e `firebase.js` (Authentication); chat em `conversa.js` (Cloud Firestore com `onSnapshot`) |
| Segundo banco acessado só pelo PHP com PDO | MySQL em `backend/php`, sempre com prepared statements |
| Comunicação por AJAX | `fetch()` com JSON em `entrar.js`, `cliente.js`, `painel.js` e `firebase.js` (aparece na aba Rede do DevTools) |
| Responsabilidades separadas | Interface no `frontend`; processamento nos arquivos PHP que recebem o pedido (`solicitacoes.php`, `status.php` e outros); acesso a dados em `dados_usuarios.php` e `dados_solicitacoes.php`, os únicos com SQL |

## Os dois bancos

**Firebase**
- **Authentication:** contas com e-mail e senha e a sessão do usuário.
- **Cloud Firestore:** as mensagens do chat de cada caso, em `chats/{nº da solicitação}/mensagens`, e o aviso automático de mudança de situação.

**MySQL**
- `usuarios`: nome, telefone e perfil (cliente ou atendente), ligados ao Firebase pelo `firebase_uid`.
- `areas_direito`: as áreas do formulário e do filtro.
- `solicitacoes`: cliente, área, responsável, relato, urgência, situação e próximo passo.
- `historico_status`: cada mudança de situação, com quem mudou, quando e a observação.

**Por que dois bancos.** O chat precisa aparecer na tela da outra pessoa no instante em que é enviado. O Firestore faz isso com `onSnapshot`; só com PHP seria preciso perguntar ao servidor a cada poucos segundos. Já solicitação, cliente, área, responsável e histórico se relacionam entre si: a fila usa JOIN e filtros, e a mudança de situação grava a solicitação e o histórico numa **transação** (`mudarSituacao` em `dados_solicitacoes.php`). Isso é o ponto forte de um banco relacional.

**Como os dois se ligam.**
- O `uid` do Firebase fica em `usuarios.firebase_uid`. Cada chamada ao PHP leva o `uid`, e o PHP confere quem é o usuário e o perfil dele no MySQL.
- O número da solicitação no MySQL é o nome da conversa no Firestore.

## Segurança

- Regras do Firestore (cópia em `bd/firestore.rules`): só quem está logado lê; cada pessoa só escreve mensagem em nome próprio (`autorUid` igual ao `uid` do login); mensagem de até 1000 caracteres; ninguém edita nem apaga; nada fora do chat é acessível.
- No PHP, o cliente só recebe os próprios casos e só o atendente muda a situação.
- O texto digitado pelos usuários entra na página com `textContent`, nunca com `innerHTML`.
- A senha do banco fica em `backend/php/conexao.php`, fora do Git. O repositório traz só o `conexao.exemplo.php`.

**Limitações conhecidas**
- O PHP confia no `uid` enviado pelo navegador e não confere o token do Firebase. A conferência exigiria uma biblioteca externa e uma conexão de saída do servidor, que a hospedagem grátis pode bloquear. Em produção, o próximo passo seria validar o token.
- As regras do Firestore deixam qualquer usuário logado ler qualquer conversa, porque o Firestore não sabe quem é o cliente de cada caso (essa informação está no MySQL).

## Estrutura

```
├── index.html            redireciona para frontend/html/index.html
├── frontend/
│   ├── html/             index.html (entrar e criar conta), cliente.html, painel.html
│   ├── css/style.css     variáveis de cor e classes de todas as telas
│   ├── javascript/       firebase.js, comum.js, conversa.js, entrar.js, cliente.js, painel.js
│   └── imagens/          logos
├── backend/php/          conexao, resposta, dados_* e as rotas (areas, usuarios, solicitacoes, solicitacao, status)
└── bd/                   banco.sql e firestore.rules
```

## Como rodar no XAMPP

1. Copie a pasta do projeto para `C:\xampp\htdocs\PortalKalus`.
2. No painel do XAMPP, ligue o **Apache** e o **MySQL**.
3. No phpMyAdmin (`http://localhost/phpmyadmin`), crie o banco `kalus` com o agrupamento `utf8mb4_general_ci` e importe `bd/banco.sql`.
4. Copie `backend/php/conexao.exemplo.php` para `backend/php/conexao.php`. Se o seu MySQL tiver senha, ajuste o arquivo.
5. Abra `http://localhost/PortalKalus/` e entre com as contas de teste.

O Firebase é o mesmo do site publicado, então as contas de teste funcionam também no XAMPP. O `banco.sql` já traz os usuários de teste com os `uid` dessas contas e três casos de exemplo. Rodar o script de novo volta o banco ao estado inicial.

Atenção: como o Firebase é o mesmo, a conversa do caso nº 4 no XAMPP é a mesma conversa do caso nº 4 no site publicado. Para testar localmente sem misturar, use outro projeto do Firebase (troque a configuração em `frontend/javascript/firebase.js`).
