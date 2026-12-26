# Copias de seguridad y restauración

Una copia es una copia completa de la base del panel: configuración, usuarios, clientes, catálogo y, si quieres, el historial de conexiones. Se cifra con la clave maestra del panel.

Los comandos de la API están en la [página en inglés](/guides/backups).

## Guarda la clave maestra

Las copias se cifran con `/opt/bitstream/data/control/master.key`. Sin esa clave nadie puede leer una copia, tampoco tú.

::: danger Copia la clave fuera del servidor
Guarda `master.key` en otro lugar, por ejemplo en tu gestor de contraseñas. Es un archivo binario de 32 bytes: `sudo base64 /opt/bitstream/data/control/master.key` la muestra como texto. Si pierdes el servidor y solo tienes las copias, la necesitas para restaurar.
:::

## Copias automáticas

Vienen encendidas: todos los días a las 04:00, en la zona horaria del panel, y se guardan las 7 más nuevas. Para cambiarlo, abre **Copias de seguridad** y usa **Copias automáticas**. La programación nunca borra las copias hechas a mano.

## Enviar copias a otro lugar

Una copia que está solo en el servidor se pierde con él. El panel también puede enviar cada copia automática a otros lugares. Usa [rclone](https://rclone.org), que el instalador pone en el servidor del panel. Puedes tener como máximo 3 lugares.

| Servicio | Lo que necesitas |
|---|---|
| S3 | Un bucket que ya existe, una clave de acceso y una clave secreta. Si no es Amazon, también la dirección del servicio. Amazon necesita la región. |
| SFTP | Un servidor, un usuario y una contraseña o una clave privada sin contraseña. |
| Google Drive | Un ID de cliente y un secreto tuyos, y un token. |
| OneDrive | Un token. |
| Dropbox | Un token. |

1. Abre **Copias de seguridad**. En **Enviar copias a otro lugar**, haz clic en **Agregar lugar**.
2. Elige el servicio y completa el formulario.
3. Define la carpeta y cuántas copias guardar allí.
4. Escribe tu contraseña, y el código 2FA si lo usas, y guarda.

El panel escribe entonces un archivo pequeño allí, lo lee y lo borra. El botón **Probar** hace lo mismo en cualquier momento.

- Solo las copias automáticas se envían solas. Para las demás, usa **Enviar** en la lista.
- Si un lugar no responde, el panel lo intenta otra vez después de 5 minutos, 30 minutos, 2 horas y 6 horas. Después deja de intentarlo con ese archivo. Un problema en un lugar no afecta a los otros ni a la copia del servidor.
- La lista de copias muestra a dónde se envió cada archivo.
- El panel borra las copias automáticas más antiguas que él mismo envió. Nunca borra otro archivo. Google Drive y OneDrive guardan los archivos borrados en la papelera por un tiempo.
- Si cambias el servidor, la cuenta, el bucket o la carpeta de un lugar, los archivos del lugar anterior se quedan y el panel ya no los borra.
- Las direcciones de una red privada se rechazan, como en el resto del panel. Para usar un servidor de tu propia red, pon `BS_FETCH_ALLOW_PRIVATE=1` en `control.env` y reinicia el panel. Esto vale también para las direcciones de EPG, listas e IA.

::: danger Sin la clave maestra los archivos no sirven
Los archivos se envían cifrados con el `master.key` de este panel. El servicio que los guarda no puede leerlos, y tú tampoco sin la clave. El panel nunca envía la clave. Guarda una copia fuera del servidor, y no en el mismo lugar que las copias.
:::

### Conectar Google Drive, OneDrive o Dropbox

El servidor del panel no tiene navegador, así que das el acceso desde tu computadora.

1. Instala [rclone](https://rclone.org/downloads/) en tu computadora.
2. En el formulario del panel, copia el comando. Es parecido a `rclone authorize "dropbox"`.
3. Ejecútalo. Se abre el navegador: entra en tu cuenta y permite el acceso.
4. Copia el texto que muestra rclone y pégalo en el panel.

Google Drive necesita un ID de cliente tuyo, porque rclone está retirando el compartido. Sigue [los pasos de la documentación de rclone](https://rclone.org/drive/#making-your-own-client-id) y escribe el ID y el secreto en el formulario antes de copiar el comando. Publica la app en la consola de Google: mientras está en prueba, Google termina el acceso después de 7 días.

El panel renueva el acceso solo. Si quitas el acceso en tu cuenta, o el servicio lo termina, el panel muestra que el acceso fue rechazado. Edita el lugar y pega un token nuevo.

### SFTP

Haz clic en **Verificar el servidor**. El panel muestra la huella de la clave del servidor. Compárala con la de tu servidor y confírmala. Después el panel solo envía archivos a un servidor con esa clave. Si reinstalas el servidor, edita el lugar y verifícalo otra vez.

## Restaurar

::: warning La restauración lo reemplaza todo
Reemplaza la base completa. Todos salen del panel y los servidores se sincronizan otra vez. Antes, Bitstream hace una copia de cómo está todo ahora, para que puedas volver.
:::

1. Si el archivo está en otro lugar, descarga el `.bsb` de allí. En **Copias de seguridad**, haz clic en **Subir respaldo** y elige el archivo.
2. Haz clic en **Restaurar**, escribe `RESTORE` y tu contraseña.

Solo se pueden restaurar copias hechas por este panel. En un servidor nuevo, copia antes el `master.key` antiguo a `/opt/bitstream/data/control/master.key`, antes de que el panel nuevo guarde nada. La mudanza completa de servidor aún no se ha probado de principio a fin.
