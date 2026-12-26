# Tienda de plugins

Los plugins agregan funciones al panel. Vienen solo de la tienda de Bitstream, dentro de tu panel. Ya no se puede instalar un plugin desde un archivo.

## Instalar un plugin

1. Abre **Plugins** en el menú del panel. Debes ser administrador.
2. En la pestaña **Tienda**, abre un plugin. Ves las fotos, el precio, qué puede hacer y qué cambió en cada versión.
3. Haz clic en **Instalar**. El panel descarga el plugin, revisa la firma y muestra lo que pide.
4. Escribe tu contraseña, y el código 2FA si lo usas, y confirma.

El plugin aparece en la pestaña **Instalados**. Allí lo activas, lo apagas, cambias sus ajustes y lo desinstalas.

La tienda necesita una clave de licencia. La clave gratis sirve. Si la página la pide, escríbela en **Licencia**.

La tienda se abre poco a poco, por licencia. Mientras la tuya espera, la página muestra **Disponible pronto**. Quien ya tiene un plugin tiene la tienda abierta.

## Plugins de pago

El pago en línea todavía no está abierto. Abre el plugin, escribe un mensaje si quieres y haz clic en **Pedir este plugin**. Cuando se acepte, aparece el botón **Instalar**. Si no aparece, haz clic en **Revisar mis plugins otra vez**.

## Actualizar

Cuando sale una versión nueva, el plugin muestra **Actualización disponible**. Ábrelo y haz clic en **Actualizar**. La actualización empieza en el momento, sin pedir la contraseña. Los ajustes y los datos se mantienen.

## Cuándo se detiene un plugin

| Caso | Qué pasa |
|---|---|
| El plazo está por terminar | La página Plugins muestra un aviso desde 7 días antes. |
| El plazo terminó | Funciona 7 días más y luego se detiene. Los ajustes y los datos se mantienen. Vuelve solo después de la renovación. |
| La tienda no responde | Los plugins instalados siguen funcionando. Los de pago se detienen tras 30 días sin respuesta y vuelven cuando la tienda responda. |
| La licencia fue revocada | Los plugins de pago se detienen. Los gratis siguen. |
| Se instaló desde un archivo | Queda apagado después de la actualización. Instálalo desde la tienda, los ajustes y los datos se mantienen. |

## Qué recibe la tienda

Tu servidor habla con `license.bitstreamott.com`. Tu navegador no. Las solicitudes llevan la clave de licencia, el id del panel, el plugin y la versión que elegiste y el mensaje que escribes en una solicitud.

## Si un plugin rompe el panel

Activa el **Modo seguro** en la pestaña **Instalados**. Detiene todos los plugins a la vez. Si el panel no abre, pon `BS_MODULES_SAFE_MODE=1` en el servidor y reinicia `bs-control`.
