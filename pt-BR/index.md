---
layout: home

hero:
  name: Bitstream
  text: Monte seu próprio serviço de IPTV
  tagline: Canais, filmes, séries, revendedores e servidores em um só painel. Feito em Go, abre rápido e gasta pouca CPU.
  image:
    src: /logo-mark.svg
    alt: Logo do Bitstream
  actions:
    - theme: brand
      text: Instale seu primeiro servidor
      link: /pt-BR/tutorials/install
    - theme: alt
      text: Como funciona (inglês)
      link: /explanation/architecture
    - theme: alt
      text: API admin
      link: /reference/admin-api

features:
  - title: Só cópia, nunca transcodifica
    details: Os nodes rodam o ffmpeg com -c copy, ou nem usam ffmpeg com o LLOD. Uma entrada por canal, dividida entre todos os espectadores a partir de um buffer de memória de tamanho fixo.
  - title: Fontes reserva
    details: Cada canal pode ter várias fontes. Se uma cai ou trava, o node passa para a próxima e volta para a principal quando ela fica saudável de novo.
  - title: Canais sob demanda
    details: O canal sobe com o primeiro espectador e desce quando o último sai. Players HLS esperam o primeiro segmento em vez de dar erro.
  - title: Árvore de servidores
    details: Espalhe um canal por vários nodes. A raiz puxa da fonte, os outros repassam a partir dela, e cada filho sabe para onde correr se o pai cair.
  - title: Funciona com os apps que as pessoas usam
    details: player_api compatível com Xtream, listas get.php, xmltv.php e as URLs de sempre. TiviMate, IPTV Smarters, XCIPTV, OTT Navigator, Kodi e VLC.
  - title: Seguro desde o projeto
    details: Os nodes nunca acessam o banco nem veem a senha dos clientes. Limite de conexões atômico, mTLS entre control e nodes, tokens de reprodução curtos e assinados.
  - title: Revenda pronta
    details: Créditos, pacotes, sub-revendedores e um painel que funciona bem no celular. Cada revendedor só vê os próprios clientes.
  - title: Tudo tem API
    details: O painel usa a mesma API admin pública que você pode automatizar. Chaves de API com escopo, lista de IPs e assinatura de requisições opcional.
---

## O que é o Bitstream

O Bitstream é um painel para operar um serviço de IPTV. Você cadastra canais e vídeos sob demanda, agrupa em bouquets e vende acesso por linhas de cliente, você mesmo ou por revendedores. Os espectadores usam os apps de IPTV que já têm.

São três programas:

| Programa | O que faz |
|---|---|
| `bs-control` | O plano de controle. Serve a API do painel e a API de clientes, conta as conexões e diz aos nodes o que fazer. Nunca roda ffmpeg. |
| `bs-license` | O servidor de licenças. Quem roda é a plataforma, não o dono do painel. Ele dá uma chave gratuita a cada painel na instalação. |
| `bs-node` | O servidor de streaming. Abre cada canal uma vez e entrega aos espectadores em MPEG-TS ou HLS. Pode rodar na mesma máquina do control ou em várias outras. |

Os dados ficam no PostgreSQL. O estado ao vivo (conexões, limites, estatísticas dos nodes) fica no Redis.

## Por onde começar

- **Primeira vez?** Siga [Instale seu primeiro servidor](/pt-BR/tutorials/install). Ele coloca o control e um node na mesma máquina.
- **Quer vender?** Veja [Seja um revendedor](/pt-BR/tutorials/reseller).
- **Vai integrar outro sistema?** A [referência da API admin](/reference/admin-api) e a [API de clientes](/reference/client-api) estão em inglês.

## Situação do projeto

O Bitstream funciona de ponta a ponta: instalação, assistente, canais, VOD, rádio, linhas, revenda e reprodução, testados num servidor real. Algumas coisas ainda faltam ou não foram testadas. As páginas que falam de algo ainda não pronto têm o selo <Badge type="warning" text="Em breve" />. A lista completa está na [página de status](/status) (em inglês).

As outras seções desta documentação ainda estão só em inglês.
