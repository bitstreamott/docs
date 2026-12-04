# Adicione seu primeiro canal e assista

Neste tutorial você adiciona um canal ao vivo pelo painel, testa a fonte, dá acesso a uma linha de cliente e assiste no VLC.

Você precisa do servidor de [Instale seu primeiro servidor](/pt-BR/tutorials/install), com o node aparecendo em **Servidores (nodes)**.

## 1. Inicie uma fonte de teste

Você precisa de algo para transmitir. O Bitstream vem com uma fonte de teste legal: uma imagem de teste em movimento com um tom, feita pelo ffmpeg. No servidor, num terminal só para isso, rode:

```bash
/opt/bitstream/bin/bs-node dev-source -listen 127.0.0.1:9000 \
  -ffmpeg /opt/bitstream/ffmpeg/latest/bin/ffmpeg
```

Ele mostra `dev source on http://127.0.0.1:9000/stream.ts`. Deixe rodando.

Na vida real a fonte é a URL que o seu provedor ou encoder passa. Nunca use canais de TV para os quais você não tem direitos, nem para teste.

## 2. Adicione o canal

No painel, abra **Canais ao vivo** e clique em **Adicionar canal**. O formulário tem algumas seções. Preencha:

- **Básico.** **Nome**: `Canal de teste`. Deixe a **Categoria** vazia por enquanto. Os apps mostram as categorias como grupos, e você pode criar depois em **Categorias**.
- **Fontes.** **URL do stream**: `http://127.0.0.1:9000/stream.ts`. A primeira fonte é a principal. As outras são [reservas](/guides/fallback-sources) (em inglês), usadas em ordem.
- **Modo de entrega.** Deixe **FFmpeg**. Ele roda o ffmpeg em modo cópia e nunca recodifica. O **LLOD** lê fontes HTTP MPEG-TS sem ffmpeg, e o **Direto** manda o cliente direto para a fonte.
- **Sob demanda.** **Iniciar só quando alguém assistir** já vem ligado. O canal começa quando chega o primeiro cliente e para 60 segundos depois que o último sai (**Parar depois de (segundos)**). Veja [Canais sob demanda](/guides/on-demand) (em inglês).
- **Servidores.** Seu node já vem marcado em **Rodar em**, porque é o único.

Clique em **Criar canal**.

## 3. Teste a fonte

Na página do canal, clique em **Testar** ao lado da fonte. O node roda o ffprobe nela. Em alguns segundos você vê o vídeo (`h264`, 1280x720), o áudio (`aac`) e o tempo para abrir. Se o teste falhar, o node não alcança a fonte. Resolva isso primeiro.

Se o painel disser que nenhum servidor está ligado, volte em **Servidores (nodes)** e confira se o seu node está conectado.

## 4. Coloque o canal num pacote de canais

Uma linha de cliente só vê o que está nos pacotes de canais dela. Um pacote de canais (bouquet) é um conjunto de canais, como "Esportes" ou "Infantil".

1. Abra **Pacotes de canais** e clique em **Criar pacote**. Dê o nome `Teste`.
2. Na aba **Ao vivo**, use **Adicionar um** para escolher o `Canal de teste`.
3. Salve.

## 5. Crie um plano e uma linha

Uma linha (uma conta de cliente) sempre nasce de um plano.

1. Abra **Planos** e clique em **Novo plano**. Dê o nome `1 mês, 1 tela`. Em **Dura**, coloque 1 mês. Em **Custo em créditos**, 1. Em **Telas ao mesmo tempo**, 1. Em **Pacotes de canais**, marque `Teste`. Em **Quem pode vender**, marque `Resellers`. Clique em **Criar plano**.
2. Abra **Linhas** e clique em **Nova linha**. Escolha o plano que você acabou de criar. O Bitstream inventa o usuário e a senha. Clique em **Criar linha**.

A janela de acesso abre com o servidor, o usuário e a senha. Deixe aberta.

## 6. Assista

Abra o VLC, escolha Mídia, Abrir fluxo de rede, e digite este endereço com os dados da janela de acesso:

```
http://203.0.113.10:2082/live/<usuario>/<senha>/<id>.ts
```

Use o endereço do seu servidor, e o `id` do canal que aparece na barra de endereço da página do canal (`/streams/1` quer dizer `1`). A imagem de teste aparece depois de um ou dois segundos. Isso é o sob demanda funcionando: o node iniciou o ffmpeg quando o VLC conectou. Use `.m3u8` no lugar de `.ts` para HLS.

Feche o VLC e espere um minuto. Em **Canais ao vivo** o canal volta para o cinza **Parado (sob demanda)**.

::: tip Testando com curl
Normalmente o cliente recebe um redirecionamento `302` para o node, em `/s/<token>/stream.ts`. O VLC segue sozinho. Com o `curl`, use `-L`, senão você só recebe uma página curta "Found":

```bash
curl -sL -o /dev/null -w '%{http_code} %{size_download}\n' --max-time 5 \
  http://203.0.113.10:2082/live/<usuario>/<senha>/<id>.ts
```

O node na máquina do control usa o modo de entrega `proxy`, então transmite pelo endereço do painel, sem redirecionamento. Ali o `-L` não atrapalha.
:::

## Automatize

Tudo acima passa pela API admin, então dá para fazer por script. Você precisa de `curl` e `jq` no seu computador (`sudo apt install jq` no Ubuntu ou Debian). Entre e guarde o token de acesso:

```bash
PANEL=http://203.0.113.10:2082/<access code>/api/v1
TOKEN=$(curl -s -X POST $PANEL/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"username":"admin","password":"sua senha"}' | jq -r .access_token)
```

O token vale por 15 minutos. Depois crie o canal. O `node_ids` coloca o canal no seu node (ele é o `1` numa instalação nova). A API deixa o `on_demand` desligado se você não mandar, enquanto o formulário do painel liga:

```bash
curl -s -X POST $PANEL/streams \
  -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' \
  -d '{
    "name": "Canal de teste",
    "mode": "ffmpeg",
    "on_demand": true,
    "node_ids": [1],
    "sources": [{"url": "http://127.0.0.1:9000/stream.ts"}]
  }' | jq '{id, name}'
```

Pacotes de canais, planos e linhas têm endpoints próprios (`POST /bouquets`, `POST /packages`, `POST /lines`). Todos estão na [referência da API admin](/reference/admin-api) (em inglês).

## O que você aprendeu

- Todo canal tem uma lista ordenada de fontes, um modo de entrega e os servidores onde roda.
- Canais sob demanda não custam nada enquanto ninguém assiste.
- Uma linha só vê os canais dos pacotes de canais dela, e recebe esses pacotes por um plano.

## Próximo passo

[Vire revendedor: crie e envie um cliente](/pt-BR/tutorials/reseller).
