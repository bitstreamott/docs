# Instale seu primeiro servidor

Neste tutorial você coloca o Bitstream em um servidor Linux: o plano de controle, um node de streaming, o PostgreSQL e o Redis, tudo na mesma máquina. No fim você tem um painel rodando, uma conta de admin e um node conectado.

Leva uns 15 minutos.

## O que você precisa

- Um servidor com **Ubuntu 22.04, Ubuntu 24.04 ou Debian 12**, em amd64 ou arm64. Uma VPS nova é o ideal.
- Acesso root por SSH.
- Acesso à internet no servidor. O instalador baixa o release do GitHub.
- Um domínio na **Cloudflare** (o plano grátis serve) e a Global API Key dessa conta da Cloudflare. O assistente não termina sem ela. O passo 0 mostra como pegar a chave.

::: tip Setup testado
O instalador foi testado de ponta a ponta no Ubuntu 24.04. O Ubuntu 22.04 e o Debian 12 são aceitos pelo script, mas ainda não foram testados. O Ubuntu 26.04 é aceito, com um aviso, mas ainda não foi testado.

O instalador primeiro atualiza os pacotes do sistema (`apt-get update` e `apt-get upgrade`). Ele nunca muda o servidor para uma nova versão do Ubuntu ou do Debian. Se a atualização pedir reinício, ele avisa, e você pode reiniciar depois.
:::

## 0. Prepare uma conta da Cloudflare

Faça isso antes, para o assistente não ficar esperando você.

Por segurança, crie uma **conta nova na Cloudflare, sem outros domínios**, e adicione nela só o domínio deste painel. O painel usa a Global API Key, que controla a conta inteira. Com uma conta separada, a chave não alcança mais nada.

1. Crie a conta em [dash.cloudflare.com/sign-up](https://dash.cloudflare.com/sign-up) e adicione o seu domínio nela. Aponte os name servers do domínio para a Cloudflare, como ela pede.
2. Abra [dash.cloudflare.com/profile/api-keys](https://dash.cloudflare.com/profile/api-keys).
3. Em **Global API Key**, clique em **View** e confirme a sua senha.
4. Copie a chave. O assistente pede a chave junto com o email da conta.

O assistente guarda a chave criptografada. Com ela o painel cria os registros DNS, pega o certificado HTTPS da Let's Encrypt e coloca o modo SSL do domínio em **Full (strict)**, com **Always Use HTTPS** ligado.

## 1. Rode o instalador

O instalador é pequeno de propósito. Ele baixa o release dos [Releases do GitHub](https://github.com/bitstreamott/bitstream/releases) de bitstreamott/bitstream, confere cada arquivo com o `SHA256SUMS` do release e inicia o painel em modo de configuração. Todo o resto você escolhe no assistente.

```bash
ssh root@seu-servidor
curl -fsSL https://raw.githubusercontent.com/bitstreamott/bitstream/main/deploy/install.sh | sudo bash
```

Ele tem só duas opções. `--version v1.2.0` instala um release específico em vez do mais recente. `--dry-run` mostra o que ele baixaria e faria, sem mudar nada:

```bash
curl -fsSL https://raw.githubusercontent.com/bitstreamott/bitstream/main/deploy/install.sh | bash -s -- --dry-run
```

No fim ele mostra o endereço do painel e um código de instalação de uso único:

```
==> Bitstream v1.2.0 is installed. Finish in the panel:
   Open:        http://203.0.113.10:2082/7f3a9c21d04b8e65/setup
   Setup code:  7KQM-2XPD
```

Se você perder, o código também fica em um arquivo:

```bash
cat /opt/bitstream/data/control/setup.code
```

Agora rodam dois serviços: o `bs-control`, o painel em modo de configuração, e o `bs-setupd`, um ajudante pequeno que roda como root e faz os passos de instalação que você escolhe no assistente. O ajudante só aceita pedidos do painel desta máquina, e para de aceitar quando a configuração termina.

## 2. Abra o assistente de instalação

Você pode abrir o assistente de dois jeitos.

**Por um túnel SSH (mais seguro).** O painel ainda não tem HTTPS, então sua senha passaria pela internet sem proteção. O túnel evita isso. No seu computador, rode:

```bash
ssh -L 2082:127.0.0.1:2082 root@seu-servidor
```

Deixe essa janela aberta e acesse `http://127.0.0.1:2082/<código de acesso>/setup` no navegador. Pelo túnel o assistente vê você no próprio servidor, então não pede o código.

**Direto no servidor.** Abra o endereço que o instalador mostrou e digite o código na primeira tela. O assistente confere o código antes de seguir. Faça isso só em um servidor de teste, ou depois que o HTTPS estiver pronto.

## 3. Siga o assistente

Cada passo de instalação mostra o que está fazendo, linha por linha. Se um passo falhar, as últimas linhas dizem o motivo, e **Tentar de novo** roda outra vez. Todo passo pode ser repetido sem risco.

1. **Idioma e fuso horário.** Inglês, espanhol ou português (Brasil), e o seu fuso. O resto do assistente segue o idioma escolhido.
2. **Boas-vindas.** Digite o código de instalação, se a tela pedir.
3. **Teste do servidor.** Clique em **Testar este servidor**. Ele confere a CPU, a memória, o disco e a placa de rede, e mede a velocidade com a Cloudflare por uns 20 segundos. Você vê quantos espectadores e canais este servidor aguenta, a 3 Mb/s por espectador. Esse número vira o limite de espectadores do servidor. Ao chegar a 80 % dele, ou do upload medido, o painel avisa. Ele nunca recusa espectadores nem canais. O resultado é uma estimativa. Se o teste de velocidade não rodar, a conta usa 1 Gb/s. Nada é instalado ainda.
4. **Banco de dados.** Escolha onde ficam seus dados. **Instalar aqui** coloca PostgreSQL e Redis neste servidor, ajustados para a memória dele, com senhas que só o painel conhece. **Usar meu próprio** conecta um PostgreSQL ou Redis gerenciado (veja [Postgres e Redis externos](/guides/external-database)). Clique em **Instalar agora**. Leva de 2 a 5 minutos. O painel reinicia no fim e a página continua sozinha.
5. **Conta de administrador.** Escolha um usuário e uma senha de pelo menos 10 caracteres. Uma frase curta funciona bem.
6. **Nome do serviço.** Os clientes veem esse nome nos apps e nas playlists.
7. **Primeiro servidor.** Escolha **Usar este servidor** e clique em **Instalar streaming aqui**. Ele instala o ffmpeg e o `bs-node` nesta máquina. Escolha **Adicionar um servidor depois** se os canais vão rodar em outras máquinas.
8. **Segurança.** **Ligar o firewall** fecha todas as portas que o Bitstream não usa. Sua porta SSH fica aberta antes de tudo, então você não fica trancado do lado de fora. Escolha **Agora não** se o seu provedor já filtra o tráfego.
9. **Cloudflare.** Cole o token e clique em **Carregar meus domínios**. Escolha o domínio e o endereço do painel, por exemplo `painel` para `painel.exemplo.com`. Deixe **Usar o proxy da Cloudflare para o painel** ligado. O **Endereço de streaming** é obrigatório e já vem com `s1`. O proxy dele vem ligado: o proxy da Cloudflare não é feito para vídeo na maioria dos planos, mas esconde o IP do servidor e protege seus dados. Confira o IP público que o assistente achou e clique em **Testar conexão**. **Concluir** só liga quando o teste passa.
10. **Pronto.** Você já entrou. O painel agora abre em `https://painel.exemplo.com`. O certificado HTTPS sai em segundo plano e leva alguns minutos. Clique em **Abrir o painel**.

Para ver o que o ajudante fez, no servidor:

```bash
journalctl -u bs-setupd -n 50
```

## 4. Confira o node

Abra **Servidores (nodes)** no menu. Seu servidor aparece ali em até um minuto, com CPU e memória. No servidor você também pode olhar o log:

```bash
journalctl -u bs-node -n 20
```

Procure a linha `enrolled`.

::: details O que aconteceu por trás
Quando você terminou o assistente, o `bs-control` gravou um token de adesão de uso único, válido por 60 minutos, em `/opt/bitstream/data/join/local.token`. O `bs-node` estava esperando esse arquivo. Ele aderiu por `https://127.0.0.1:8443`, conferiu o certificado do control e apagou o arquivo. Um node que adere pelo loopback recebe o modo de entrega `proxy`, então os clientes chegam a ele pelo endereço do painel. Para adicionar outras máquinas, veja [Adicionar um node](/guides/add-node) (em inglês).
:::

## 5. Sua licença gratuita

Ao concluir o assistente, o painel ativou a licença gratuita. O Bitstream não tem limites: crie quantas linhas, canais e servidores quiser. O painel faz uma verificação por dia. Se o servidor de licença estiver fora do ar, nada para. Abra **Licença** no menu para ver a chave e a última verificação. Veja [Gratuito, com licença](/pt-BR/explanation/licensing).

## O que você tem agora

- O `bs-control` rodando na porta 2082, com o painel e a API admin em `/api/v1`.
- O `bs-node` conectado a ele, pronto para rodar canais.
- PostgreSQL e Redis nesta máquina, os dois ouvindo só em localhost.
- Config em `/opt/bitstream/etc`, dados em `/opt/bitstream/data`.

Para ver de novo o endereço do painel, com o código de acesso:

```bash
sudo bs-access code
```

::: tip Guarde um backup fora do servidor
O arquivo `/opt/bitstream/data/control/master.key` criptografa as senhas das linhas, os segredos de API e os backups. Cada backup leva essa chave dentro dele, protegida pela sua chave de licença, e assim um servidor novo consegue abrir. Faça um backup e guarde [fora deste servidor](/pt-BR/guides/backups).
:::

## Próximo passo

[Adicione seu primeiro canal](/pt-BR/tutorials/first-channel).
