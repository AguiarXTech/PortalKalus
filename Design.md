# Design.md: Portal do Cliente KALUS

Marca: KALUS Escritório de Advocacia. As telas de referência abaixo foram desenhadas com o nome provisório "Elo Jurídico" e um ícone provisório; na implementação, use o nome e a logo da seção 13.

Telas de referência:

- Área do cliente: https://claude.ai/artifact/VwVH93M7a5Lms5MCKFiu39
- Painel do atendente: https://claude.ai/artifact/92x9jECpxw1MGP5RhzAecb
- Fluxo no celular: https://claude.ai/artifact/3T7T372akx9Qxr5VMEG8XB

Guia de estilo do projeto. Qualquer tela nova, gerada por pessoa ou por agente de IA, segue estas regras à risca. Em caso de dúvida, copie o que já existe nas telas de referência em vez de inventar.

## 1. Princípio

O portal tem cara de documento jurídico bem diagramado, não de aplicativo genérico. Papel claro, tinta escura, filetes finos e dourado usado só como pontuação. Nada de cards coloridos, sombras, gradientes de fundo ou cantos arredondados.

## 2. Cores

Use somente estas variáveis. Não existe preto puro nem branco puro no projeto.

```css
:root {
  --papel: #F3F1EC;        /* fundo da página */
  --papel-2: #E9E5DC;      /* faixa de destaque, balão do escritório, linha selecionada */
  --campo: #FBFAF7;        /* fundo de inputs, painel lateral */
  --tinta: #111110;        /* texto principal, botões, filete forte */
  --tinta-suave: #3E3C37;  /* texto secundário */
  --apagado: #6E6A61;      /* rótulos, metadados */
  --filete: #CFC9BC;       /* bordas de 1px e divisórias */
  --preto: #0E0E0D;        /* faixas escuras (avisos, indicadores) */
  --preto-texto: #EDEAE2;  /* texto sobre faixa escura */
  --ouro-1: #B8933F;
  --ouro-2: #D9BC68;
  --ouro-3: #EAD58A;
  --ouro-escuro: #8A6D2B;  /* dourado legível sobre papel (hover, avisos) */
  --ok: #2F7D4F;           /* só no indicador "online" */
}
```

Proporção 60-30-10:

- 60% papel (`--papel`, `--papel-2`, `--campo`): fundo e superfícies.
- 30% tinta (`--tinta`, `--preto`): texto, filetes fortes, faixas escuras e botões secundários. É a cor da marca.
- 10% dourado: só a ação principal da tela (um botão por tela, com o gradiente dourado e texto `#17140B`), o filete de 72px abaixo do título, o marcador do que é novo ou ativo e a etapa atual da linha de situação. Nunca como fundo de bloco.

## 3. Tipografia

- Títulos: Source Serif 4, peso 300 ou 400, `letter-spacing: -0.02em`. Itálico só para dar ênfase a uma palavra do título principal.
- Texto, números e rótulos: IBM Plex Sans. Números e letras usam a mesma fonte; não há fonte monoespaçada no projeto.
- Rótulos de seção e de campo: IBM Plex Sans 600, 11px, maiúsculas, `letter-spacing: .12em`, cor `--apagado`.
- Escala com contraste alto: título da página 64px (desktop) e 36px (celular) com `letter-spacing: -0.03em` e `line-height: 1.02`; título de seção 36px; título de item 19 a 22px; corpo 15px; texto de apoio logo abaixo do título 14px; metadados 13px.

```html
<link href="https://fonts.googleapis.com/css2?family=Source+Serif+4:ital,opsz,wght@0,8..60,300;0,8..60,400;0,8..60,600;1,8..60,400&family=IBM+Plex+Sans:wght@400;500;600&display=swap" rel="stylesheet">
```

## 4. Texto

- Texto corrido sempre. Não use ponto médio, travessão ou hífen como separador ("Família · Alta" vira "Família com urgência alta"; "16:09 · Paula" vira "Paula às 16:09").
- Frases curtas e concretas, focadas no que o cliente precisa fazer. Sem "desbloqueie", "mergulhe", "revolucione", "solução completa" ou emojis.
- O próximo passo de cada caso é sempre uma frase de ação: "Enviar a certidão de nascimento", não "Pendente".

## 5. Forma e espaço

- Cantos retos em tudo (`border-radius: 0`).
- Separação por filetes de 1px `--filete`; filete de 2px `--tinta` acima de um bloco importante (conversa, formulário de status). Nunca sombra.
- Respiro generoso: 120px entre blocos de assuntos diferentes no desktop, 56px dentro do mesmo assunto, 24px de margem lateral no celular.
- Layout assimétrico: coluna principal larga e coluna lateral estreita separada por filete vertical. Evite fileiras de cards iguais; nos indicadores, o número que pede ação ocupa o dobro da largura.
- Fundo com granulação de 2 a 4% (`grao.png` repetido) no papel e nas faixas escuras.

## 6. Ordem das informações

A tela começa pelo que o usuário precisa ver para agir, não por um banner.

- Cliente com caso em andamento: primeiro o que pede ação dele, depois o andamento dos casos, por último a busca de dúvidas e a abertura de novo pedido.
- Atendente: primeiro o que está sem responsável, depois a fila filtrável, depois o detalhe do caso aberto.
- Cliente novo (sem casos): a busca de dúvidas é o topo da tela.

## 7. Componentes

- Ação principal: uma por tela, gradiente dourado, texto `#17140B` em 600, 44 a 54px de altura, sem ícone; seta "→" só no fim de ações que levam a outra tela.
- Botão comum: fundo `--tinta`, texto `--papel`.
- Botão secundário: borda 1px `--tinta`, fundo transparente.
- Campo: fundo `--campo`, borda 1px `--filete` (ou `--tinta` quando é o campo principal da tela), foco com contorno de 2px `--ouro-1`.
- Situação do caso: quadrado de 8px antes do texto, que difere também em claridade. Aberta = contorno `--tinta`; Em análise = `--ouro-1`; Aguardando você = `--tinta` cheio e texto em negrito; Agendada = `--apagado`; Encerrada = contorno `--apagado` e texto `--apagado`.
- Linha de situação: 4 filetes de 2px em grade; concluídas em `--tinta`, atual em dourado, futuras em `--filete`.
- Tabela: cabeçalho em rótulo maiúsculo com filete de 1px `--tinta` embaixo; linhas com filete `--filete`; linha selecionada em `--papel-2`.
- Chat: balão do cliente em `--tinta` com texto claro; balão do escritório em `--papel-2`. Cantos retos. Autor e hora em texto corrido abaixo ("Paula às 16:31").
- Aviso em tempo real: faixa `--preto` no topo, marcador dourado "Agora", uma frase e um botão com contorno.

## 8. Ícones

Prefira texto a ícone ("Avisos", "Voltar", "Enviar", "Fechar"). O único desenho fixo é a marca do escritório. Se um ícone for indispensável, use Phosphor Icons (peso Light) ou Heroicons Outline, com traço de 1.5px na cor do texto. Nunca Lucide e nunca emoji.

## 9. Movimento

- Transições de 0.2s em cor, fundo e borda de links, botões e campos.
- Aviso novo entra com fade de 0.6s e deslocamento de 4px.
- Nada além disso: sem animações de entrada de página, parallax ou Lottie.
- Respeite `prefers-reduced-motion` desligando tudo.

## 10. Acessibilidade

- Contraste mínimo de 4.5:1 em todo texto, inclusive rótulos de 11px.
- Alvos de toque com pelo menos 44px.
- Elementos reais: `<button>`, `<a href>`, `<input>` com `<label>`. Nunca `onclick` em `div`.
- A situação do caso nunca depende só da cor: o texto do status sempre aparece.

## 11. Proibido

- Gradientes roxos ou azuis, brilho neon e gradiente como fundo de seção.
- `box-shadow` de qualquer tipo; separe com bordas sólidas de 1px.
- `border-radius` maior que 0, inclusive em chips, avatares e balões.
- Seções com 3 ou 4 cards simétricos lado a lado com ícone, título e duas linhas.
- `#FFFFFF` e `#000000`.
- Inter, Roboto, Poppins ou qualquer fonte fora da seção 3; fonte monoespaçada.
- Ícones Lucide e emojis.
- Ponto médio, travessão ou hífen como separador de informações.
- Palavras de marketing genéricas ("desbloqueie", "mergulhe", "revolucione", "no cenário atual").
- Ilustrações vetoriais genéricas, fotos de banco e gráficos decorativos sem dado real.
- Números inventados apresentados como reais; dados de exemplo ficam marcados como ilustrativos.

## 12. Telas

Cada tela abaixo descreve os blocos na ordem em que aparecem. Larguras de referência: desktop com conteúdo em até 1240px e 48px de margem lateral; celular com 390px de largura e 24px de margem.

### 12.1 Entrar e criar conta (`index.html`)

1. Faixa preta com granulação: logo KALUS na versão negativa, rótulo "Portal do cliente", título "Seu caso, sem precisar ligar para perguntar." e filete dourado.
2. Abas "Entrar" e "Criar conta", sublinhado de 2px em `--tinta` na aba ativa.
3. Campos de e-mail e senha; link "Esqueci a senha" alinhado à direita do rótulo.
4. Ação principal dourada "Entrar →".
5. Frase curta sobre privacidade.
6. Rodapé com horário de atendimento e endereço em lista de definição com filetes.

No desktop, a faixa preta vira a coluna esquerda (40% da largura) e o formulário fica à direita.

### 12.2 Área do cliente (`cliente.html`)

1. Cabeçalho: logo KALUS (só o nome, sem a frase de baixo, com 22px de altura), navegação em texto (Início, Minhas solicitações, Dúvidas frequentes), "Avisos" com contador em quadrado preto e número dourado, nome do cliente e botão "Sair" com contorno.
2. Faixa preta "Agora" com a última notificação em tempo real e o botão "Abrir solicitação →". Some quando não há notificação nova.
3. Coluna principal:
   1. Rótulo "Portal do cliente", título de 64px dizendo o que pede ação ("Mariana, um caso seu espera por você."), filete dourado e uma frase de apoio de 14px.
   2. "Seus casos": tabela com nº, assunto, área, situação e data. A linha "Aguardando você" traz o link "Enviar documento".
   3. A 120px de distância, "Nova dúvida": título de 36px, campo de busca com botão "Pesquisar", filtro de áreas em links, resultados com a primeira resposta aberta e "Isso resolveu? Sim / Não", e a ação principal dourada "Não encontrei. Abrir solicitação →".
4. Coluna lateral, separada por filete vertical: caso selecionado com título, linha de situação, próximo passo, responsável, histórico em frases e a conversa com campo de mensagem.

Cliente sem nenhum caso: a seção "Nova dúvida" sobe para o topo e o título vira a pergunta de busca.

### 12.3 Nova solicitação (`nova.html` ou etapa dentro de `cliente.html`)

1. Cabeçalho com "Voltar" e "Passo 2 de 3".
2. Título "Conte o que aconteceu".
3. Área do direito em grade de 3 colunas de opções retangulares; a escolhida fica com fundo `--tinta`.
4. Relato em área de texto com borda `--tinta`.
5. Bloco "Talvez isso já responda" em `--papel-2`, preenchido pela busca no FAQ enquanto o cliente digita.
6. Urgência em controle segmentado (Pode esperar, Esta semana, Hoje).
7. Ação principal dourada "Enviar ao escritório →".

### 12.4 Acompanhar solicitação (celular)

1. Cabeçalho com "Voltar" e o número da solicitação.
2. Faixa preta com o aviso em tempo real.
3. Área e data, título do caso, linha de situação e próximo passo.
4. Conversa ocupando o espaço restante e campo fixo no rodapé com o botão "Enviar".

### 12.5 Painel do atendente (`painel.html`)

1. Cabeçalho com navegação (Fila, Meus casos, Encerradas, Base de respostas, Relatórios) e o nome de quem está logado com indicador online.
2. Faixa preta de indicadores em grade assimétrica (2fr 1fr 1fr 1fr): "Sem responsável" primeiro, com número de 72px e filete dourado; depois abertas, aguardando cliente e tempo médio da primeira resposta.
3. Coluna principal: título "Fila de solicitações" de 44px, filtros (busca, área, situação, urgência em controle segmentado) e tabela ordenada por urgência e chegada. Urgência alta tem sublinhado dourado; mensagens novas aparecem como "2 nova(s)" com marcador dourado.
4. Painel lateral em `--campo` com borda: caso selecionado, relato do cliente, formulário "Atualizar atendimento" (responsável, nova situação, observação para o histórico e ação principal dourada "Assumir e salvar") e a conversa com respostas prontas.

## 13. Marca

- Nome: KALUS. Na frase de apoio, "ESCRITÓRIO DE ADVOCACIA".
- Logo: a palavra KALUS em serifa clássica e encorpada, na cor `--tinta`, com um ramo de oliveira dourado (`--ouro-1`, chapado) no lugar da barra do A. Abaixo, "ESCRITÓRIO DE ADVOCACIA" em sem serifa com espaçamento largo, na mesma largura da palavra.
- Arquivos: ficam na pasta `marca/` do projeto. Use sempre o arquivo; nunca redesenhe a logo em CSS ou com texto.
- Versões:
  - principal, para fundo claro;
  - negativa, para as faixas pretas (texto `#F3F1EC` e ramo `#D9BC68`);
  - de uma cor, toda em `--tinta`;
  - monograma (o A com o ramo), para favicon e ícones.
- Respiro mínimo em volta da logo: a altura do A.
- Tamanhos mínimos: logo completa com 120px de largura; só a palavra com 80px; abaixo disso, use o monograma.
- No cabeçalho das telas internas, use só a palavra KALUS, sem a frase de baixo. A logo completa aparece na tela de entrar.
- Se a pasta `marca/` ainda não tiver o arquivo em vetor (SVG), use o PNG disponível e deixe anotado como pendência.
