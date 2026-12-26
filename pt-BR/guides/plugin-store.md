# Loja de plugins

Plugins adicionam recursos ao painel. Eles vêm só da loja do Bitstream, dentro do seu painel. Não é mais possível instalar um plugin por arquivo.

## Instalar um plugin

1. Abra **Plugins** no menu do painel. É preciso ser administrador.
2. Na aba **Loja**, abra um plugin. Você vê as fotos, o preço, o que ele pode fazer e o que mudou em cada versão.
3. Clique em **Instalar**. O painel baixa o plugin, confere a assinatura e mostra o que ele pede.
4. Digite a sua senha, e o código 2FA se você usa, e confirme.

O plugin aparece na aba **Instalados**. Lá você liga, desliga, muda as configurações e desinstala.

A loja precisa de uma chave de licença. A chave grátis serve. Se a página pedir uma, digite em **Licença**.

A loja é liberada aos poucos, por licença. Enquanto a sua aguarda, a página mostra **Disponível em breve**. Quem já tem um plugin tem a loja aberta.

## Plugins pagos

O pagamento pela internet ainda não está aberto. Abra o plugin, escreva uma mensagem se quiser e clique em **Pedir este plugin**. Quando o pedido for aceito, o botão **Instalar** aparece. Se não aparecer, clique em **Conferir meus plugins de novo**.

## Atualizar

Quando sai uma versão nova, o plugin mostra **Atualização disponível**. Abra e clique em **Atualizar**. A atualização começa na hora, sem pedir a senha. As configurações e os dados ficam.

## Quando um plugin para

| Caso | O que acontece |
|---|---|
| O prazo está perto do fim | A página Plugins mostra um aviso a partir de 7 dias antes. |
| O prazo passou | Ele funciona por mais 7 dias e depois para. As configurações e os dados ficam. Ele volta sozinho depois da renovação. |
| A loja não responde | Os plugins instalados continuam funcionando. Os pagos param depois de 30 dias sem resposta e voltam quando a loja responder. |
| A licença foi cancelada | Os plugins pagos param. Os grátis continuam. |
| Ele foi instalado por arquivo | Fica desligado depois da atualização. Instale pela loja, as configurações e os dados são mantidos. |

## O que a loja recebe

O seu servidor fala com `license.bitstreamott.com`. O seu navegador não. Os pedidos levam a chave de licença, o id do painel, o plugin e a versão que você escolheu e a mensagem que você escreve em um pedido.

## Se um plugin quebrar o painel

Ligue o **Modo seguro** na aba **Instalados**. Ele para todos os plugins de uma vez. Se o painel não abrir, coloque `BS_MODULES_SAFE_MODE=1` no servidor e reinicie o `bs-control`.
