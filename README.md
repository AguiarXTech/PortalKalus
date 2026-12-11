# Portal do Cliente KALUS

Portal de um escritório de advocacia. O cliente abre solicitações, acompanha a situação dos casos e conversa com o escritório pelo chat. O atendente vê a fila, filtra, assume os casos, muda a situação e responde o cliente.

Site publicado: https://portalkalus.infinityfreeapp.com

## Contas de teste

Cliente: `teste@gmail.com` com a senha `123456789`

Atendente: `atendente@gmail.com` com a senha `123456789`

## Como testar

Entre como cliente e abra uma solicitação em "Nova solicitação". Numa janela anônima, entre como atendente, abra o caso na fila, mude a situação e clique em "Assumir e salvar". Na janela da cliente o aviso chega no chat sem recarregar a página, e as duas janelas podem trocar mensagens.

## Os dois bancos

O Firebase é usado direto pelo JavaScript. O Authentication cuida do login e o Firestore guarda as mensagens do chat, que aparecem na hora para a outra pessoa com o `onSnapshot`.

O MySQL é acessado só pelo PHP com PDO. Ele guarda os usuários, as áreas, as solicitações e o histórico de cada mudança de situação, que se relacionam entre si.

O JavaScript fala com o PHP por AJAX usando `fetch()`, e o PHP responde em JSON. O `uid` do Firebase fica salvo na tabela `usuarios`, e é assim que o PHP sabe quem está logado.

## Como rodar no XAMPP

Copie a pasta para `C:\xampp\htdocs\PortalKalus`, ligue o Apache e o MySQL, crie o banco `kalus` no phpMyAdmin e importe o `bd/banco.sql`. Depois copie o `backend/php/conexao.exemplo.php` com o nome `conexao.php` e abra `http://localhost/PortalKalus/`.
