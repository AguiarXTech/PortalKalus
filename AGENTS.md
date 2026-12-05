# Instruções para o agente de programação

Você vai implementar o projeto final da disciplina Web 1: o Portal do Cliente KALUS, um portal para escritório de advocacia. Leia este arquivo inteiro antes de escrever qualquer código.

## 1. Documentos desta pasta

| Arquivo | O que é |
|---|---|
| `Atividade_final.pdf` | Enunciado do professor. Os requisitos dele são obrigatórios e definem a nota. |
| `Plataforma.md` | Especificação do sistema: requisitos, bancos, API, fluxos, segurança e publicação. |
| `Design.md` | Guia visual: cores, tipografia, componentes, telas, marca e o que é proibido. |
| `marca/` | Arquivos da logo KALUS. |

## 2. Ordem de prioridade

Quando duas fontes discordarem, vale a de cima:

1. **O enunciado (`Atividade_final.pdf`).** Requisitos obrigatórios:
   - HTML, CSS e JavaScript na interface;
   - Firebase usado direto pelo JavaScript, sem PHP no meio;
   - segundo banco acessado só pelo PHP com PDO;
   - comunicação por AJAX;
   - responsabilidades separadas entre interface, processamento e dados.
2. **O padrão das minhas atividades anteriores de Web 1**, que estão neste projeto. Tecnologias, estrutura de pastas, nomes, forma de conectar ao banco, forma de fazer as requisições e estilo de código seguem o que eu já fiz.
3. **`Plataforma.md`.** As decisões técnicas dele (pastas, nomes de arquivos, bibliotecas) são sugestões. Onde o meu padrão for diferente, adapte o documento ao meu padrão, não o contrário. O que não se negocia nele: os requisitos funcionais, o modelo de dados, a divisão entre Firebase e MySQL e as regras de segurança.
4. **`Design.md`** para tudo o que é visual.

## 3. Primeiro passo obrigatório: levantar o meu padrão

Antes de criar qualquer arquivo do projeto novo:

1. Percorra as pastas das minhas atividades e aulas anteriores de Web 1 neste projeto.
2. Escreva um arquivo `PADRAO.md` na raiz com o que encontrou:
   - tecnologias e versões usadas: PHP, forma de carregar o Firebase (CDN, versão do SDK, módulos), bibliotecas de CSS ou JavaScript, se houver;
   - estrutura de pastas e nomes de arquivos;
   - como a conexão PDO é feita (arquivo, nome da variável ou classe, configuração);
   - como as requisições AJAX são feitas (`fetch` ou `XMLHttpRequest`, `async/await` ou `.then`, formato do JSON enviado e recebido, tratamento de erro);
   - estilo do PHP (procedural ou orientado a objetos, `require` ou `include`, como os dados chegam e como a resposta é devolvida);
   - estilo do JavaScript (módulos ou scripts comuns, funções ou classes, nomes em português ou inglês);
   - como o Firebase foi configurado e usado nas aulas;
   - qualquer convenção que se repita (comentários, indentação, validação de formulário).
3. Liste as diferenças entre o meu padrão e o que o `Plataforma.md` propõe, e diga como vai adaptar cada uma.
4. **Pare e me mostre o `PADRAO.md`.** Só comece a implementar depois da minha confirmação.

Se não encontrar atividades anteriores, ou se elas não cobrirem alguma parte (por exemplo, nunca usei Firestore), diga isso no `PADRAO.md` e proponha a solução mais simples possível dentro das tecnologias da disciplina.

## 4. Regras de tecnologia

- **Nada de tecnologia que eu não usei na disciplina** sem me perguntar antes. Isso inclui: frameworks de JavaScript (React, Vue, jQuery, se eu não usei), frameworks de PHP (Laravel e similares), frameworks de CSS (Bootstrap, Tailwind), Composer, Node no servidor, TypeScript e bibliotecas de ícones.
- **Validação do token do Firebase no PHP:** o `Plataforma.md` sugere a biblioteca `firebase/php-jwt`. Se eu nunca usei biblioteca externa em PHP, me pergunte antes de adicionar e explique a alternativa. A alternativa mais simples é enviar o `uid` e registrar a limitação no README.
- **Firebase:** carregue do mesmo jeito que nas aulas. Use só Authentication e Cloud Firestore. Não use Cloud Storage nem Cloud Functions.
- **MySQL:** sempre PDO com prepared statements. Nenhum valor concatenado em SQL.
- **Hospedagem:** tudo precisa rodar no InfinityFree. Nada de WebSocket, processos em segundo plano ou extensões de PHP fora do padrão.

## 5. Regras de código

- Siga a indentação, os nomes e a organização do `PADRAO.md`.
- Interface, processamento e acesso a dados ficam em arquivos separados, como o enunciado exige.
- Todo texto vindo de usuário entra na página com `textContent`, nunca com `innerHTML`.
- Credenciais ficam num arquivo fora do Git, com um arquivo de exemplo sem senhas no repositório.
- Comente só o que não for óbvio. Os comentários servem para eu explicar o código na apresentação: em português, curtos, explicando o porquê.
- Use apenas dados fictícios. Nenhum dado real de cliente.

## 6. Regras visuais

- Siga o `Design.md` à risca, inclusive a seção 11 (Proibido).
- Crie um único arquivo de CSS com as variáveis da seção 2 do `Design.md` e reaproveite as classes em todas as páginas.
- Texto da interface sempre corrido, sem ponto médio, travessão ou hífen separando informações. Números e letras na mesma fonte.
- Use os arquivos da pasta `marca/` para a logo. As telas de referência mostram o nome provisório "Elo Jurídico"; o nome certo é KALUS.

## 7. Como trabalhar

1. Siga a ordem de execução da seção 12 do `Plataforma.md`, uma etapa por vez.
2. No fim de cada etapa:
   - diga o que foi feito e como testar (o que abrir, o que clicar, o que deve aparecer);
   - liste os arquivos criados ou alterados;
   - aponte qualquer desvio do `Plataforma.md` ou do `Design.md` e o motivo.
3. Não passe para a etapa seguinte com a anterior quebrada.
4. Faça um commit por etapa, com mensagem em português descrevendo o que mudou.
5. Se algo no enunciado, no meu padrão e nos documentos não fechar, pergunte. Não invente requisito.

## 8. O que não fazer

- Não altere nem apague as minhas atividades anteriores; elas são só referência.
- Não mude requisito, modelo de dados ou divisão entre os bancos sem me perguntar.
- Não deixe as regras do Firestore em modo de teste.
- Não coloque senha, chave de banco ou credencial no repositório.
- Não use texto de exemplo genérico ("Lorem ipsum") nem palavras de marketing.

## 9. Entrega final

Ao terminar, confira contra a seção 5 do enunciado:

- site publicado no InfinityFree e funcionando com duas contas (cliente e atendente);
- código completo no GitHub com `README.md` (descrição, link do site, como rodar localmente e a explicação dos dois bancos da seção 4 do `Plataforma.md`);
- roteiro do vídeo da seção 14 do `Plataforma.md` testado do começo ao fim.
