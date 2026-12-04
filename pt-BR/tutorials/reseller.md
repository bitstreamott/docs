# Vire revendedor: crie e envie um cliente

Neste tutorial você monta o lado de revenda do Bitstream. Primeiro, como admin, você cria uma conta de revendedor e dá alguns créditos. Depois, como revendedor, você cria um cliente, envia o acesso pelo WhatsApp e renova.

Você precisa do servidor de [Instale seu primeiro servidor](/pt-BR/tutorials/install) e do pacote de canais `Teste` e do plano `1 mês, 1 tela` do [tutorial anterior](/pt-BR/tutorials/first-channel).

## Como a revenda funciona

- Um **plano** é o que o revendedor vende: quanto tempo a linha dura, quantos aparelhos podem assistir ao mesmo tempo e quais pacotes de canais ele inclui. Um grupo de revenda só vê os planos que marcam esse grupo em **Quem pode vender**.
- Cada plano tem um preço em **créditos**. O admin dá créditos aos revendedores. Criar ou renovar uma linha tira créditos do saldo do revendedor.
- Uma **linha** é uma conta de cliente. O cliente digita o usuário e a senha num app de IPTV.
- Um revendedor só vê as próprias linhas e as próprias sub-revendas.

## 1. Crie o revendedor

Como admin, abra **Revendedores** e clique em **Novo revendedor**. Preencha um usuário, por exemplo `juliana`, e uma senha com pelo menos 10 caracteres. Deixe o **Grupo** em `Resellers`. Clique em **Criar usuário**.

A janela mostra o login e a senha salvos. Use **Copiar tudo** e mande para a Juliana numa mensagem privada.

## 2. Dê créditos

Abra **Créditos**, busque `juliana` e coloque 10 créditos com **Adicionar**. Cada movimento aparece na lista abaixo, com quem fez.

## 3. Entre como revendedor

Abra o painel numa janela anônima do navegador e entre como `juliana`. O painel de revenda é feito para o celular: **Início**, **Clientes**, um **+** grande para **Novo cliente**, **Vencendo** e **Mais**. O início mostra o saldo de créditos.

## 4. Crie um cliente

Toque em **Novo cliente**.

1. Deixe **Pago** e escolha o plano `1 mês, 1 tela`. O formulário mostra quanto custa e o saldo depois.
2. Digite o **Nome do cliente**, por exemplo `Carlos`.
3. Digite o número de **WhatsApp** do cliente, por exemplo `21 99876-5432`. Sem código do país, o Bitstream coloca o código do painel. Ele é 55 (Brasil), a não ser que o admin tenha mudado o **Código do país dos telefones** em **Configurações**, Geral.
4. Deixe o usuário e a senha como estão. O Bitstream inventa os dois.
5. Toque em **Criar por 1 crédito**.

A linha vence daqui a um mês, e a Juliana fica com 9 créditos.

## 5. Envie o acesso

A janela de acesso abre na hora. Ela tem duas abas:

| Aba | Para que serve |
|---|---|
| **Login Xtream** | Servidor, usuário e senha, para apps com login "Xtream codes", como TiviMate ou IPTV Smarters. |
| **Link da lista** | Um link M3U Plus ou M3U simples, para apps que pedem a URL de uma lista, mais a URL do EPG para o guia de programação. |

Embaixo fica a mensagem do WhatsApp. A janela mostra para qual número ela vai, por exemplo "Vai para +55 21 99876-5432.". Toque em **Enviar no WhatsApp** para abrir a conversa com o texto pronto, ou em **Copiar mensagem**.

A mensagem começa com o nome do cliente ("Olá Carlos!"). Para mudar o texto, use **Editar mensagem**. A sua versão fica salva em **Minha conta**, e você pode usar `{name}`, `{server}`, `{username}`, `{password}`, `{expires}` e `{m3u}` nela. O admin define o padrão para todos em **Configurações**, Geral, **Mensagem de WhatsApp para novas linhas**.

O endereço do servidor vem das configurações do painel (`general.client_url`, ou o endereço do painel que você colocou no assistente).

## 6. Renove quando o mês acabar

Abra **Vencendo**, ou o cliente em **Clientes**, e toque em **Renovar**. Escolha quantos meses. A janela mostra o custo e o saldo depois. As opções que você não consegue pagar ficam cinza, com quantos créditos faltam.

Com 0 créditos, Início, Novo cliente e Renovar mostram um aviso com **Pedir créditos**, que abre um chamado para o admin.

## Automatize

O painel usa a API admin, então um revendedor pode fazer tudo isso por script. Você precisa de `curl` e `jq`. Entre como revendedor:

```bash
PANEL=http://203.0.113.10:2082/<access code>/api/v1
RTOKEN=$(curl -s -X POST $PANEL/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"username":"juliana","password":"uma senha bem longa"}' | jq -r .access_token)
```

Crie uma linha. Um revendedor precisa mandar o `package_id` (pegue em `GET /packages`):

```bash
curl -s -X POST $PANEL/lines \
  -H "Authorization: Bearer $RTOKEN" -H 'Content-Type: application/json' \
  -d '{"package_id": 1, "client_name": "Carlos", "client_phone": "21 99876-5432"}' \
  | jq '{id, username, password, exp_date}'
```

Pegue os links e uma mensagem pronta para o cliente, e depois renove:

```bash
curl -s $PANEL/lines/1/playlist-links -H "Authorization: Bearer $RTOKEN" | jq
curl -s -X POST $PANEL/lines/1/renew \
  -H "Authorization: Bearer $RTOKEN" -H 'Content-Type: application/json' \
  -d '{"periods": 1}' | jq '{id, exp_date}'
```

Sem créditos suficientes, a API responde `402` com o código `insufficient_credits`.

::: info Chaves de API para revendedores
Grupos de revenda não podem criar chaves de API por padrão. O admin liga isso por grupo em **Grupos e permissões**, em **Chaves de API**. Enquanto estiver desligado, as chaves de revendedores respondem `403 api_keys_not_allowed`. Veja [Chaves de API e assinatura](/guides/api-keys) (em inglês).
:::

## O que você aprendeu

- Planos definem duração, telas, pacotes de canais e preço. Revendedores vendem planos, não configurações soltas.
- Os créditos vão do admin para os revendedores, e dos revendedores para as sub-revendas.
- A janela de acesso tem tudo o que o cliente precisa, pronto para mandar no WhatsApp.

## Próximo passo

- Leia [como um cliente se conecta](/explanation/viewer-flow) (em inglês) para ver o que acontece quando o Carlos aperta o play.
- Automatize a sua loja com [chaves de API](/guides/api-keys) (em inglês).
