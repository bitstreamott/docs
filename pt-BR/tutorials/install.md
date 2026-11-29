# Instale seu primeiro servidor

Neste tutorial você coloca o Bitstream em um servidor Linux: o plano de controle, um node de streaming, o PostgreSQL e o Redis, tudo na mesma máquina. No fim você tem um painel rodando, uma conta de admin e um node conectado.

Leva uns 15 minutos.

## O que você precisa

- Um servidor com **Ubuntu 22.04, Ubuntu 24.04 ou Debian 12**, em amd64 ou arm64. Uma VPS nova é o ideal.
- Acesso root por SSH.
- Acesso à internet no servidor. O instalador baixa o release do GitHub.
- Um domínio na **Cloudflare** (o plano grátis serve) e um token de API da Cloudflare. O assistente não termina sem ele. O passo 0 mostra como criar o token.

::: tip Setup testado
O instalador foi testado de ponta a ponta no Ubuntu 24.04. O Ubuntu 22.04 e o Debian 12 são aceitos pelo script, mas ainda não foram testados.
:::

## 0. Crie o token da Cloudflare

Faça isso antes, para o assistente não ficar esperando você.

1. Abra [dash.cloudflare.com/profile/api-tokens](https://dash.cloudflare.com/profile/api-tokens).
2. Clique em **Create Token** e depois em **Create Custom Token**.
3. Adicione duas permissões: **Zone, Zone, Read** e **Zone, DNS, Edit**.
4. Em **Zone Resources**, escolha **Include**, **Specific zone** e o seu domínio.
5. Crie o token e copie. A Cloudflare mostra ele uma vez só.

O assistente guarda o token criptografado. Ele usa o token para criar os registros DNS do painel e para pegar o certificado HTTPS.

## 1. Pegue o instalador

O instalador baixa os binários e o painel web dos [Releases do GitHub](https://github.com/bitstreamott/bitstream/releases) de bitstreamott/bitstream e confere cada arquivo com o `SHA256SUMS` do release.

Entre no servidor e baixe o script:

```bash
ssh root@seu-servidor
curl -fsSLO https://raw.githubusercontent.com/bitstreamott/bitstream/main/deploy/install.sh
chmod +x install.sh
```

Para ver o que ele vai baixar, sem mudar nada:

```bash
./install.sh --dry-run --role both
```

## 2. Rode o instalador

Rode o instalador com o papel `both`. Isso quer dizer control e node nesta máquina:

```bash
sudo ./install.sh --role both
```

Ele instala o release mais recente. Use `--version v1.2.0` para um release específico.

O instalador mostra cada passo. Ele:

1. Cria um usuário de sistema por serviço (`bs-control`, `bs-node`) no grupo `bitstream`, e as pastas em `/opt/bitstream` (`bin`, `etc`, `data`, `logs`). Cada serviço é dono da própria pasta de dados e do próprio arquivo de config, então o node não consegue ler as chaves do control.
2. Grava ajustes do kernel para muitas conexões longas em `/etc/sysctl.d/90-bitstream.conf` e liga o BBR.
3. Instala o PostgreSQL 16 (ou usa o que você já tem) e ajusta ao tamanho da sua RAM.
4. Instala o Redis, deixa ele só em `127.0.0.1`, coloca uma senha e desliga a persistência.
5. Instala as versões padrão do ffmpeg (8.1 e latest) em `/opt/bitstream/ffmpeg/` e confere os checksums.
6. Grava os arquivos de config `/opt/bitstream/etc/control.env` e `node.env`.
7. Instala as units do systemd e inicia o `bs-control` e o `bs-node`.
8. Abre as portas no firewall e liga o ufw. A sua porta de SSH é liberada primeiro, então você não fica trancado para fora.
9. Mostra o endereço do painel e um código de instalação de uso único.

Você pode rodar o instalador de novo quando quiser. Ele mantém suas senhas e segredos e só muda o que estiver diferente.

::: warning Firewall
O instalador liga o ufw por padrão. Se você mesmo cuida do firewall, use `--firewall rules` (só adiciona as regras, não liga o ufw) ou `--firewall off`. Todas as opções estão na [referência do instalador](/reference/installer) (em inglês).
:::

## 3. Veja se está rodando

```bash
systemctl status bs-control bs-node
journalctl -u bs-control -f
```

Você deve ver `http listening` com o endereço `:8080`, e uma linha que começa com `setup pending`. Essa linha aparece em toda partida até você terminar o assistente, e diz qual arquivo guarda o código de instalação. Aperte Ctrl+C para parar de seguir o log.

O `bs-node` também está rodando, mas ainda não está conectado. Ele espera o assistente, que entrega para ele um token de adesão de uso único.

## 4. Abra o assistente de instalação

O fim da saída do instalador fica assim:

```
   Open the setup wizard:  http://203.0.113.10:8080/setup
   One-time setup code:    7KQM-2XPD
```

Se você perder, o código também está num arquivo:

```bash
cat /opt/bitstream/data/control/setup.code
```

Você pode abrir o assistente de dois jeitos.

**Por um túnel SSH (mais seguro).** O painel ainda não tem HTTPS, então a sua senha passaria pela internet sem criptografia. O túnel evita isso. No seu computador, rode:

```bash
ssh -L 8080:127.0.0.1:8080 root@seu-servidor
```

Deixe essa janela aberta e vá em `http://127.0.0.1:8080/setup` no navegador. Pelo túnel o assistente vê você no próprio servidor, então não pede o código.

**Direto no servidor.** Abra o endereço que o instalador mostrou e digite o código de instalação na primeira tela. O assistente confere o código antes de você seguir. Faça isso só num servidor de teste, ou depois de configurar o HTTPS.

O assistente tem sete passos curtos:

1. **Boas-vindas.** Digite o **Código de instalação**, se a tela pedir. Se o banco, o Redis ou a chave mestra tiver problema, a tela avisa aqui.
2. **Conta de admin.** Escolha um usuário e uma senha com pelo menos 10 caracteres. Uma frase curta funciona bem.
3. **Idioma e fuso horário.** Inglês, português (Brasil) ou espanhol, e o seu fuso.
4. **Nome do serviço.** O cliente vê esse nome no app e nas listas.
5. **Primeiro servidor.** Escolha **Usar este servidor**.
6. **Cloudflare.** Cole o token e clique em **Carregar meus domínios**. Escolha o domínio e o endereço do painel, por exemplo `painel` para `painel.exemplo.com`. Deixe **Usar o proxy da Cloudflare no painel** ligado. Se quiser um endereço separado para o streaming, preencha **Endereço de streaming**, por exemplo `tv`. Deixe o proxy dele desligado: o proxy da Cloudflare não é feito para vídeo na maioria dos planos. Confira o IP público que o assistente achou e clique em **Testar conexão**. **Concluir instalação** só liga quando o teste passa. Se falhar, o campo em vermelho diz o que corrigir, por exemplo uma permissão que falta no token.
7. **Pronto.** Você já entrou. O painel agora abre em `https://painel.exemplo.com`. O certificado HTTPS sai em segundo plano e leva alguns minutos. A tela final e as **Configurações** mostram o andamento. Clique em **Abrir o painel**.

## 5. Confira o node

Abra **Servidores (nodes)** no menu. Seu servidor aparece ali em até um minuto, com CPU e memória. No servidor você também pode olhar o log:

```bash
journalctl -u bs-node -n 20
```

Procure a linha `enrolled`.

::: details O que aconteceu por trás
Quando você terminou o assistente, o `bs-control` gravou um token de adesão de uso único, válido por 60 minutos, em `/opt/bitstream/data/join/local.token`. O `bs-node` estava esperando esse arquivo. Ele aderiu por `https://127.0.0.1:8443`, conferiu o certificado do control e apagou o arquivo. Um node que adere pelo loopback recebe o modo de entrega `proxy`, então os clientes chegam a ele pelo endereço do painel. Para adicionar outras máquinas, veja [Adicionar um node](/guides/add-node) (em inglês).
:::

## 6. Sua licença gratuita

Ao concluir o assistente, o painel ativou a licença gratuita. O Bitstream não tem limites: crie quantas linhas, canais e servidores quiser. O painel faz uma verificação por dia. Se o servidor de licença estiver fora do ar, nada para. Abra **Licença** no menu para ver a chave e a última verificação. Veja [Gratuito, com licença](/pt-BR/explanation/licensing).

## O que você tem agora

- O `bs-control` rodando na porta 8080, com o painel e a API admin em `/api/v1`.
- O `bs-node` conectado a ele, pronto para rodar canais.
- PostgreSQL e Redis nesta máquina, os dois ouvindo só em localhost.
- Config em `/opt/bitstream/etc`, dados em `/opt/bitstream/data`.

::: danger Faça backup da chave mestra
O arquivo `/opt/bitstream/data/control/master.key` criptografa as senhas das linhas, os segredos de API e os backups. Se você perder esse arquivo, seus backups não podem ser restaurados. Copie para um lugar seguro agora.
:::

## Próximo passo

[Adicione seu primeiro canal](/pt-BR/tutorials/first-channel).
