# Actualizar el panel

El panel busca una versión nueva de Bitstream en GitHub cada seis horas. Solo lee el número de la última versión. No envía nada sobre tu panel y no instala nada por su cuenta.

Necesitas la versión 0.6.0 o posterior. Para llegar a ella desde una versión anterior, ejecuta el instalador en el servidor una vez.

## Actualizar desde el panel

1. Abre el panel como propietario. Cuando hay una versión nueva, la tarjeta **Estado del servicio** lo indica.
2. Haz clic en **Qué cambió** para leer los cambios y luego en **Actualizar ahora**.
3. Escribe tu contraseña y el código 2FA. La verificación en dos pasos debe estar activa.

El panel hace lo siguiente:

1. Hace una copia de la base de datos. Si la copia falla, la actualización se detiene ahí y nada cambia.
2. Descarga la versión de GitHub y comprueba cada archivo.
3. Instala la versión nueva. El panel se reinicia unos segundos y la página vuelve sola.
4. El servidor de streaming de esta máquina inicia la versión nueva junto a la anterior y mueve a los clientes poco a poco. Quien está viendo no se corta.

Los paquetes del sistema no se actualizan. Usa `apt-get upgrade` para eso, cuando la base de datos pueda reiniciarse.

## Otros servidores de streaming

Los servidores en otras máquinas siguen en su versión y continúan funcionando. Actualiza cada uno en **Servidores**, con la instalación por SSH.

## Si no termina

La tarjeta muestra el final del registro y el botón **Intentar de nuevo**. El registro completo está en el servidor:

```bash
journalctl -u bitstream-update
```

Siempre puedes actualizar a mano: ejecuta el instalador otra vez. Conserva tus datos.

Un panel que no se instaló con el instalador (Docker, por ejemplo) no puede actualizarse solo.
