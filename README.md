# Portal do Cliente KALUS

Esse é o meu projeto final de Desenvolvimento Web I. É um portal para um escritório de advocacia onde o cliente abre uma solicitação contando o problema dele, acompanha em que pé está o caso e conversa com a equipe do escritório por um chat. Do outro lado, o atendente vê a fila de solicitações, filtra, assume os casos, muda a situação de cada um e responde o cliente.

Fiz o portal de presente para a Kamilly Oliveira, que está se formando em Direito. O escritório ainda não existe, então todos os nomes, telefones, endereços e casos que aparecem no site são inventados.

## Onde testar

O site está publicado em https://portalkalus.infinityfreeapp.com

Professor, o senhor indicou a Freehostia, mas lá o plano grátis só funciona com um domínio próprio, então eu publiquei no InfinityFree, que tem o mesmo tipo de servidor com PHP e MySQL e já dá um endereço grátis.

Para entrar como cliente use o e-mail `teste@gmail.com` com a senha `123456789`. Essa conta é da Mariana Costa, uma cliente de exemplo que já tem três casos abertos.

Para entrar como atendente use o e-mail `atendente@gmail.com` com a mesma senha `123456789`. Essa conta é da Paula Reis, que trabalha no escritório.

Também dá para criar uma conta nova na aba "Criar conta", e toda conta criada por ali entra como cliente.

## Como testar em uns 2 minutos

Primeiro entre como cliente. A tela já abre mostrando o caso que está esperando uma resposta dela. Desça até "Nova solicitação", escolha a área, escreva o que aconteceu, marque se é urgente e clique em "Enviar ao escritório". O caso novo aparece na lista "Seus casos" na hora.

Depois abra uma janela anônima e entre como atendente. O caso que a cliente acabou de abrir já está na fila. Ali dá para testar os filtros de situação, área e urgência e também a busca pelo número, pelo assunto ou pelo nome do cliente.

Clique no caso, escolha a nova situação, escreva o próximo passo e uma observação e clique em "Assumir e salvar". O caso passa a ser da Paula e o histórico ganha uma linha nova.

Agora volte na janela da cliente sem recarregar a página. O aviso de que a situação mudou chega sozinho no chat do caso. Se abrir o caso de novo, a situação, a responsável e o histórico já aparecem atualizados. Por último é só trocar mensagens entre as duas janelas para ver o chat funcionando em tempo real.

## Como o projeto atende o que foi pedido

A interface é toda feita em HTML, CSS e JavaScript puro. As páginas ficam em `frontend/html`, o estilo inteiro está em um arquivo só, o `frontend/css/style.css`, e os scripts ficam em `frontend/javascript`.

O Firebase é usado direto pelo JavaScript, sem passar pelo PHP. O login e o cadastro usam o Firebase Authentication nos arquivos `firebase.js` e `entrar.js`, e o chat usa o Cloud Firestore no arquivo `conversa.js`.

O segundo banco é um MySQL que só o PHP acessa, sempre com PDO e prepared statements. Esses arquivos ficam em `backend/php`.

A comunicação entre o JavaScript e o PHP é feita por AJAX com `fetch()` mandando e recebendo JSON, então nenhuma ação recarrega a página. Dá para ver essas chamadas na aba Rede do DevTools.

As responsabilidades ficam separadas assim: a interface fica no `frontend`. O processamento fica nos arquivos PHP que recebem cada pedido, que são `areas.php`, `usuarios.php`, `solicitacoes.php`, `solicitacao.php` e `status.php`. O acesso aos dados fica em `dados_usuarios.php` e `dados_solicitacoes.php`, que são os únicos arquivos com SQL.

Os requisitos funcionais que o portal cumpre são o cadastro e o login de usuários, a abertura de solicitações pelo formulário, a consulta dos casos com o detalhe e o histórico, a alteração da situação de um caso pelo atendente, a pesquisa e os filtros da fila e o chat em tempo real entre cliente e escritório.

## Os dois bancos de dados

No Firebase ficam as contas de login com e-mail e senha, que o Authentication guarda e controla, e as mensagens do chat de cada caso, que ficam no Firestore em `chats/{número da solicitação}/mensagens`. O aviso automático que o atendente manda quando muda a situação também vai por ali.

No MySQL ficam quatro tabelas. A `usuarios` guarda o nome, o telefone e o perfil de cada pessoa, que pode ser cliente ou atendente. A `areas_direito` guarda as áreas que aparecem no formulário e no filtro. A `solicitacoes` guarda cada caso com o cliente, a área, o responsável, o relato, a urgência, a situação e o próximo passo. A `historico_status` guarda cada mudança de situação com quem mudou, quando mudou e a observação.

Eu usei dois bancos porque cada um é bom numa coisa diferente. O chat precisa aparecer na tela da outra pessoa no mesmo instante em que é enviado, e o Firestore faz isso sozinho com o `onSnapshot`. Se fosse só com PHP, a página teria que ficar perguntando para o servidor a cada poucos segundos se chegou mensagem nova. Já os casos, os clientes, as áreas e o histórico têm tudo a ver uns com os outros. A fila precisa juntar essas tabelas com JOIN e filtrar, e quando o atendente muda a situação o sistema grava o caso e o histórico juntos dentro de uma transação, que fica na função `mudarSituacao`. Se uma das duas gravações falhar, nenhuma vale. Esse tipo de coisa é o ponto forte de um banco relacional.

Os dois bancos se conversam assim: quando a pessoa cria a conta, o Firebase gera um código único chamado `uid`, e esse código fica salvo na coluna `firebase_uid` da tabela `usuarios`. Toda chamada que o JavaScript faz para o PHP leva esse `uid`, e o PHP usa ele para descobrir quem é a pessoa e se ela é cliente ou atendente. Além disso, o número da solicitação no MySQL é o mesmo nome da conversa no Firestore, então cada caso tem o seu chat.

O caminho completo fica assim: a pessoa clica em algo na página, o JavaScript manda o pedido com `fetch()` para o PHP, o PHP confere os dados, usa o PDO para ler ou gravar no MySQL e devolve um JSON, e o JavaScript mostra o resultado na tela. O login e o chat não passam pelo PHP, o JavaScript fala direto com o Firebase.

## Segurança

As regras do Firestore, que estão copiadas em `bd/firestore.rules`, só deixam quem está logado ler o chat, cada pessoa só consegue mandar mensagem no próprio nome, a mensagem tem no máximo 1000 caracteres e ninguém consegue editar nem apagar mensagens.

No PHP o cliente só recebe os casos dele, e só o atendente consegue mudar a situação de um caso. Tudo o que o usuário digita entra na página com `textContent`, nunca com `innerHTML`. A senha do banco fica no arquivo `backend/php/conexao.php`, que não vai para o GitHub, e no repositório fica só o `conexao.exemplo.php` sem senha.

Tem duas limitações que eu sei que existem. A primeira é que o PHP confia no `uid` que o navegador manda e não confere o token do Firebase, porque isso precisaria de uma biblioteca externa e de uma conexão de saída que a hospedagem grátis pode bloquear. Num sistema de verdade esse seria o próximo passo. A segunda é que qualquer pessoa logada consegue ler qualquer conversa, porque o Firestore não sabe quem é o cliente de cada caso, já que essa informação está no MySQL.

## Como o projeto está organizado

Na raiz tem um `index.html` que só redireciona para a tela de entrar. A pasta `frontend` tem as páginas em `html`, que são a tela de entrar e criar conta, a área do cliente e o painel do atendente, o estilo em `css`, os scripts em `javascript` e as logos em `imagens`. A pasta `backend/php` tem a conexão, os arquivos de acesso a dados e os arquivos que recebem os pedidos. A pasta `bd` tem o `banco.sql`, que cria as tabelas com os dados de exemplo, e a cópia das regras do Firestore.

## Como rodar no XAMPP

Copie a pasta do projeto para `C:\xampp\htdocs\PortalKalus` e ligue o Apache e o MySQL no painel do XAMPP.

Abra o phpMyAdmin em `http://localhost/phpmyadmin`, crie um banco chamado `kalus` com o agrupamento `utf8mb4_general_ci` e importe o arquivo `bd/banco.sql`.

Faça uma cópia do arquivo `backend/php/conexao.exemplo.php` com o nome `conexao.php`. Se o seu MySQL tiver senha, coloque ela nesse arquivo.

Depois é só abrir `http://localhost/PortalKalus/` e entrar com as mesmas contas de teste. O Firebase é o mesmo do site publicado, então as contas funcionam igual no XAMPP. O `banco.sql` já cria os dois usuários de teste e três casos de exemplo, e se rodar ele de novo o banco volta para o começo.

Só um detalhe: como o Firebase é o mesmo, a conversa de um caso no XAMPP é a mesma conversa do caso com o mesmo número no site publicado.
