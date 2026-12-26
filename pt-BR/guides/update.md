# Atualizar o painel

O painel procura uma versão nova do Bitstream no GitHub a cada seis horas. Ele só lê o número da última versão. Não envia nada sobre o seu painel e não instala nada sozinho.

É preciso ter a versão 0.6.0 ou mais nova. Para chegar nela a partir de uma versão antiga, rode o instalador no servidor uma vez.

## Atualizar pelo painel

1. Abra o painel como dono. Quando há versão nova, o cartão **Status do serviço** avisa.
2. Clique em **O que mudou** para ler as mudanças e depois em **Atualizar agora**.
3. Digite a sua senha e o código 2FA. O login em duas etapas precisa estar ativo.

O painel faz o seguinte:

1. Faz um backup do banco de dados. Se o backup falhar, a atualização para ali e nada muda.
2. Baixa a versão do GitHub e confere cada arquivo.
3. Instala a versão nova. O painel reinicia por alguns segundos e a página volta sozinha.
4. O servidor de streaming desta máquina inicia a versão nova ao lado da antiga e muda os clientes aos poucos. Quem está assistindo não cai.

Os pacotes do sistema não são atualizados. Use `apt-get upgrade` para isso, quando o banco de dados puder reiniciar.

## Outros servidores de streaming

Os servidores em outras máquinas ficam na versão atual e continuam funcionando. Atualize cada um em **Servidores**, com a instalação por SSH.

## Se não terminar

O cartão mostra o fim do log e o botão **Tentar de novo**. O log completo está no servidor:

```bash
journalctl -u bitstream-update
```

Sempre dá para atualizar à mão. Rode o instalador de novo, como em [Instalação](/pt-BR/tutorials/install). Ele mantém os seus dados.

Um painel que não foi instalado com o instalador (Docker, por exemplo) não consegue se atualizar sozinho.
