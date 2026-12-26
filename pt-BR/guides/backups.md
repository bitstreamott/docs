# Backup e restauração

Um backup é uma cópia completa do banco do painel: configurações, usuários, clientes, catálogo e, se você quiser, o histórico de conexões. Ele é criptografado com a chave mestra do painel.

Os comandos da API estão na [página em inglês](/guides/backups).

## Guarde a chave mestra

Os backups são criptografados com `/opt/bitstream/data/control/master.key`. Sem essa chave ninguém lê um backup, nem você.

::: danger Copie a chave para fora do servidor
Guarde o `master.key` em outro lugar, por exemplo no seu gerenciador de senhas. É um arquivo binário de 32 bytes: `sudo base64 /opt/bitstream/data/control/master.key` mostra a chave como texto. Se o servidor for perdido e você só tiver os backups, vai precisar dela para restaurar.
:::

## Backups automáticos

Vêm ligados: todo dia às 04:00, no fuso do painel, guardando os 7 mais novos. Para mudar, abra **Backups** e use **Backups automáticos**. Os backups feitos à mão nunca são apagados pelo agendamento.

## Enviar backups para outro lugar

Um backup que fica só no servidor se perde junto com ele. O painel também pode enviar cada backup automático para outros lugares. Ele usa o [rclone](https://rclone.org), que o instalador coloca no servidor do painel. Você pode ter no máximo 3 lugares.

| Serviço | O que você precisa |
|---|---|
| S3 | Um bucket que já existe, uma chave de acesso e uma chave secreta. Se não for a Amazon, também o endereço do serviço. A Amazon precisa da região. |
| SFTP | Um servidor, um usuário e uma senha ou uma chave privada sem senha. |
| Google Drive | Um ID de cliente e um segredo seus, e um token. |
| OneDrive | Um token. |
| Dropbox | Um token. |

1. Abra **Backups**. Em **Enviar backups para outro lugar**, clique em **Adicionar lugar**.
2. Escolha o serviço e preencha o formulário.
3. Defina a pasta e quantas cópias guardar lá.
4. Digite a sua senha, e o código 2FA se você usa, e salve.

O painel então grava um arquivo pequeno lá, lê de volta e apaga. O botão **Testar** faz o mesmo a qualquer momento.

- Só os backups automáticos são enviados sozinhos. Para os outros, use **Enviar** na lista.
- Se um lugar não responde, o painel tenta de novo depois de 5 minutos, 30 minutos, 2 horas e 6 horas. Depois disso, para de tentar aquele arquivo. Um problema em um lugar não afeta os outros nem o backup do servidor.
- A lista de backups mostra para onde cada arquivo foi enviado.
- O painel apaga os backups automáticos mais antigos que ele mesmo enviou. Nunca apaga outro arquivo. O Google Drive e o OneDrive guardam os arquivos apagados na lixeira por um tempo.
- Se você mudar o servidor, a conta, o bucket ou a pasta de um lugar, os arquivos do lugar antigo ficam lá e o painel não os apaga mais.
- Endereços de rede privada são recusados, como no resto do painel. Para usar um servidor da sua própria rede, coloque `BS_FETCH_ALLOW_PRIVATE=1` no `control.env` e reinicie o painel. Isso vale também para endereços de EPG, listas e IA.

::: danger Sem a chave mestra os arquivos não servem
Os arquivos vão criptografados com o `master.key` deste painel. O serviço que guarda não consegue ler, e você também não, sem a chave. O painel nunca envia a chave. Guarde uma cópia fora do servidor, e não no mesmo lugar dos backups.
:::

### Conectar Google Drive, OneDrive ou Dropbox

O servidor do painel não tem navegador, então você libera o acesso pelo seu computador.

1. Instale o [rclone](https://rclone.org/downloads/) no seu computador.
2. No formulário do painel, copie o comando. Ele é parecido com `rclone authorize "dropbox"`.
3. Rode o comando. O navegador abre: entre na conta e permita o acesso.
4. Copie o texto que o rclone mostra e cole no painel.

O Google Drive precisa de um ID de cliente seu, porque o compartilhado do rclone está sendo desativado. Siga [os passos da documentação do rclone](https://rclone.org/drive/#making-your-own-client-id) e digite o ID e o segredo no formulário antes de copiar o comando. Publique o app no console do Google: enquanto ele está em teste, o Google encerra o acesso depois de 7 dias.

O painel renova o acesso sozinho. Se você tirar o acesso na sua conta, ou o serviço encerrar, o painel mostra que o acesso foi recusado. Edite o lugar e cole um token novo.

### SFTP

Clique em **Verificar o servidor**. O painel mostra a impressão digital da chave do servidor. Compare com a do seu servidor e confirme. Depois disso, o painel só envia arquivos para um servidor com essa chave. Se você reinstalar o servidor, edite o lugar e verifique de novo.

## Restaurar

::: warning A restauração troca tudo
Ela substitui o banco inteiro. Todos saem do painel e os servidores sincronizam de novo. Antes, o Bitstream faz um backup de como está agora, para você poder voltar.
:::

1. Se o arquivo está em outro lugar, baixe o `.bsb` de lá. Em **Backups**, clique em **Enviar backup** e escolha o arquivo.
2. Clique em **Restaurar**, digite `RESTORE` e a sua senha.

Só backups feitos por este painel podem ser restaurados. Em um servidor novo, copie antes o `master.key` antigo para `/opt/bitstream/data/control/master.key`, antes de o painel novo guardar qualquer coisa. A mudança completa de servidor ainda não foi testada do começo ao fim.
