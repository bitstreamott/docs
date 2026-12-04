# Por que o node serve vídeo em Go (e quando usar nginx)

O nginx é um ótimo servidor web. Muitos painéis de IPTV colocam o nginx na frente de tudo. Então a pergunta é justa: os nodes do Bitstream aguentariam mais espectadores se o nginx enviasse o vídeo?

Medimos isso. A resposta curta: não para canais ao vivo, e não para filmes por HTTP. Depois das correções abaixo, o Go usa a mesma CPU que o nginx para arquivos e aguenta 50.000 espectadores em um node. O nginx ainda ganha em um caso: filmes por HTTPS em um node muito carregado. As notas completas, com os números, estão em `docs/research/nginx-delivery.md` (em inglês). Versão em inglês desta página: [Why the node serves video in Go](/explanation/node-delivery-go-vs-nginx).

## O que o node faz para cada espectador

Enviar bytes é a parte fácil. Para cada espectador o node também:

- confere o token de reprodução e o IP do espectador;
- permite uma conexão por sessão, para o link não ser compartilhado;
- liga o canal sob demanda quando chega o primeiro espectador;
- conta os bytes de cada espectador, para logs e limites;
- avisa o painel a cada 10 segundos quem está assistindo;
- corta o espectador na hora quando o painel derruba a conexão (limite de conexões).

Se o nginx enviasse os bytes, tudo isso continuaria precisando do Go, ou teria que ser refeito dentro do nginx.

## Canais ao vivo: o Go é a ferramenta certa

Um canal ao vivo não é um arquivo. O node guarda os últimos segundos de cada canal na memória e entrega os mesmos bytes para todos os espectadores. O nginx não lê essa memória. Ele teria que buscar o stream no Go e repassar. Isso aumenta o trabalho, não diminui.

O ao vivo era o que mais gastava CPU, porque cada espectador recebia muitas escritas pequenas. Agora cada espectador recebe uma escrita a cada 200 ms, com tudo o que chegou nesse tempo. Os players guardam segundos de vídeo, então ninguém percebe a espera. Cada espectador tem a sua própria fila, então fontes que mandam em rajadas e players pausados não causam problema. Um espectador muito atrasado pula para a imagem ao vivo. Ele só é desconectado quando não recebe nenhum dado por 60 segundos. Um celular lento nunca deixa o canal lento para os outros.

| TS ao vivo a 5 Mb/s, 2 núcleos do nosso servidor de teste antigo | Antes | Depois |
|---|---|---|
| 1000 espectadores: parte do bitrate que receberam | 54 % | 100 % |
| CPU por Gbps | 62 % de um núcleo | 32 % |

## Filmes (VOD) e catch-up

Aqui o nginx tem um truque conhecido: o `sendfile`. O kernel manda o arquivo para a rede sem copiar os dados para dentro do programa.

O Go faz o mesmo, mas o node não fazia, por causa de um pequeno invólucro que contava os bytes. Isso foi corrigido, com um teste que falha se quebrar de novo:

| 1000 espectadores a 5 Mb/s, HTTP | CPU por Gbps | Inícios mais lentos (p99) | Reconexões |
|---|---|---|---|
| node antes | 29 % de um núcleo | 2 s | 21 |
| node agora | 15 % | 0,13 s | 0 |
| nginx | 15 % | 0,08 s | 0 |

As reconexões vinham de um tempo limite. O node derrubava o espectador cujo player parava de ler por 15 segundos, e os players fazem isso quando o buffer está cheio. Agora o limite é 60 segundos, como no nginx. Derrubar um espectador pelo painel agora corta na hora também um download longo de filme, sem esperar o próximo avanço no filme.

## 50.000 espectadores em um node

A pergunta dos operadores: um node com link de 10 a 25 Gbps aguenta 50.000 espectadores de 200 a 500 kb/s?

Testamos em uma máquina, por loopback, com 2 núcleos para o node e 2 para a ferramenta de carga. Isso testa conexões e CPU, não a placa de rede.

| 2 núcleos de um processador recente de notebook | 10.000 | 25.000 | 50.000 |
|---|---|---|---|
| TS ao vivo a 234 kb/s: Gbps enviados | 2,95 | 7,20 | 14,5 |
| Filmes lidos a 320 kb/s: Gbps enviados | 3,20 | 8,08 | 16,2 |
| Espectadores que caíram ou ficaram atrasados | 0 | 0 | 0 |
| Memória do bs-node por espectador | 40 KB | 40 KB | 40 KB |

Canais reais rodam a 3 Mb/s ou mais. Nessa taxa, os mesmos 14,5 Gbps dão cerca de 4.800 espectadores, e a placa de rede acaba primeiro: cerca de 330 espectadores por 1 Gbps. São estimativas até um teste a 3 Mb/s confirmá-las.

Com taxas baixas, 50.000 espectadores cabem, com 2 GB de memória para o bs-node. O nginx usa menos memória por espectador (cerca de 13 KB), mas 2 GB é pouco para um node desse tamanho. O que acaba primeiro é o kernel. O limite padrão de memória do TCP era pequeno demais para 50.000 espectadores. O [guia de ajuste](/guides/tuning#many-viewers-on-one-node) (em inglês) lista o que configurar. O **System tuning** do painel configura quase tudo.

Quantos núcleos um node de 25 Gbps precisa, por esses números: cerca de 2 núcleos para filmes e de 3 a 9 para canais ao vivo, em um processador recente. No nosso servidor de teste de 2012, cerca do dobro.

## Quando o nginx vale a pena

**Filmes por HTTPS em um node carregado.** No Ubuntu 24.04 o nginx usa TLS no kernel. O kernel criptografa e envia o arquivo de uma vez. O Go não consegue fazer isso.

| 500 espectadores a 5 Mb/s, HTTPS | CPU por Gbps |
|---|---|
| Go | 50 % |
| nginx, TLS normal | 59 % |
| nginx com TLS no kernel | 36 % |

A economia é de cerca de um quarto da CPU. Começa a fazer diferença quando um node envia mais de 3 a 5 Gbps de filmes por HTTPS e a CPU fica acima de 60 %.

Nesse caso o plano é um modelo híbrido. O Go continua conferindo o token, a sessão e os limites. Depois o Go diz ao nginx "envie este arquivo" (`X-Accel-Redirect`), e o nginx envia os bytes.

## O custo do híbrido

- Mais um serviço para instalar, atualizar e acompanhar.
- TLS no kernel precisa do Ubuntu 24.04 ou mais novo, ou do nginx do nginx.org.
- O nginx precisa de uma cópia do certificado do node, e de um reload a cada renovação.
- A contagem de bytes chega quando o download termina, não a cada 10 segundos.
- Derrubar um espectador vale na próxima requisição (um avanço no filme ou uma reconexão), não no meio de um download longo. No Go é na hora.

## Resumo

| Conteúdo | Melhor escolha |
|---|---|
| TS ao vivo | Go, sempre |
| HLS e DASH ao vivo | Go |
| Filmes e catch-up, HTTP | Go |
| Filmes e catch-up, HTTPS, acima de 3 a 5 Gbps por node | Go para as checagens, nginx para os bytes |
| Filmes em HLS para players web (nginx-vod-module) | Não precisa agora |

Para atender mais espectadores, adicione nodes e use a server tree. É mais simples e mais seguro do que colocar um segundo servidor web em cada node.
