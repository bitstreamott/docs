# Gratuito, com licença

O Bitstream é gratuito, e vai continuar assim. Não existem planos pagos, período de teste nem limite de linhas, canais, servidores ou conexões.

Mesmo assim, todo painel tem uma licença. Ela é gratuita, e o painel recebe a sua sozinho quando você conclui o assistente de instalação.

## Por que existe uma licença gratuita

- **Registro.** A plataforma sabe quais painéis existem e qual versão cada um roda. É assim que ela consegue avisar sobre atualizações e correções de segurança.
- **Abuso.** A plataforma pode revogar uma chave usada para abuso ou conteúdo ilegal, como canais de TV piratas.

Só isso. A licença nunca conta nem limita nada.

## O que o painel envia

Na instalação, e depois uma vez por dia, o painel envia:

- o ID do painel (um ID aleatório criado na instalação),
- o endereço (a URL do painel),
- a versão do Bitstream,
- um email, só se você digitou um no assistente ou na página **Licença**.

Nada sobre seus clientes, linhas, canais ou espectadores é enviado.

## A instalação precisa do servidor de licença

O assistente só termina com a licença ativa. Se não der para falar com o servidor de licença, o assistente avisa e nada é criado. Confira se o servidor tem acesso à internet e clique em **Concluir instalação** de novo. Tentar de novo é sempre seguro: o mesmo painel recebe sempre a mesma chave.

## Offline nunca bloqueia nada

Depois da instalação, o painel faz uma verificação por dia. Se o servidor de licença estiver fora do ar ou o seu servidor estiver sem internet, nada acontece: os canais tocam, as linhas funcionam e você pode criar novas. A página **Licença** mostra quando foi a última verificação e se deu certo.

## Quando uma licença é revogada

Se a plataforma revogar uma chave, a próxima verificação avisa o painel. Então:

- Aparece um aviso vermelho no painel, e a página **Licença** mostra o motivo.
- Criar novas linhas, canais, rádios, canais criados e importações é recusado com o erro `license_revoked`.
- Tudo o que já existe continua funcionando. Os canais no ar continuam tocando e as linhas existentes continuam assistindo. Você ainda pode editar, renovar e apagar.

Se achar que é um engano, fale com a equipe do Bitstream. Quando a plataforma restaurar a chave, a próxima verificação (ou **Ativar de novo** na página **Licença**) libera o bloqueio.

## A página Licença

Abra **Licença** no menu (ou **Configurações > Licença**). Ela mostra a chave, o status, quando foi ativada e a última verificação. **Ativar de novo** registra o painel de novo e verifica o status na hora. A chave continua a mesma.

## Os planos do painel são outra coisa

Os **planos** (pacotes) do painel são o que os revendedores vendem aos clientes: uma duração, um preço em créditos e um conjunto de bouquets. Eles não têm nada a ver com a licença do Bitstream. Veja [Categorias, bouquets e planos](/guides/bouquets-plans) (em inglês).

## Laboratórios de teste

`BS_LICENSE_SKIP=1` no `bs-control` deixa o assistente terminar sem licença, e o painel nunca se registra. Use só em testes automáticos e laboratórios sem internet. Veja a [configuração](/reference/configuration#license-on-the-control) (em inglês).
