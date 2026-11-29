# Despliegue de bajo costo

Bitstream no necesita un servidor grande. Cada parte puede estar donde cuesta menos. Esta página explica dónde cabe cada parte, qué no funciona y por qué.

::: warning Los precios cambian
Todos los precios aquí son aproximados, en dólares, a la fecha en que se escribieron. Los proveedores cambian precios y planes gratuitos a menudo. Compruébalos antes de contratar. Los nombres son ejemplos, no recomendaciones.
:::

## Dónde puede estar cada parte

| Parte | Dónde | Aproximado |
|---|---|---|
| Panel (SPA) | Cloudflare Pages. Ver [Panel on Cloudflare Pages](/guides/cloudflare-pages) (en inglés). | Gratis |
| Edges del panel | VPS pequeñas y desechables delante del panel. Si una se bloquea o la atacan, cámbiala por otra. | US$3-5 al mes cada una |
| `bs-control` | Una VPS pequeña (Hetzner, Contabo) o Fly.io, Railway. | US$5-10 al mes |
| PostgreSQL | Gestionado: Neon, Aiven, Supabase, DigitalOcean. O en la VPS del control. | Gratis hasta unos US$20-50 al mes |
| Redis | En la VPS del control (lo más barato) o gestionado: Aiven Valkey, Redis Cloud. | Gratis hasta unos US$10 al mes |
| `bs-node` | Servidores dedicados con mucho ancho de banda incluido. | Este es el costo real |

Todo lo que está encima de la última fila es pequeño. El tráfico de video es la factura. Un node que envía 1 Gbps todo el mes mueve unos 300 TB. Elige los servidores de los nodes por el tráfico incluido y la velocidad del puerto, no por la CPU.

## Qué no funciona

### El control en serverless

Lambda, Workers, Vercel y plataformas parecidas ejecutan el código en cada petición y lo detienen después. El control no encaja ahí:

- los nodes mantienen conexiones largas abiertas con el control (el canal de nodes en el puerto 8443);
- las tareas en segundo plano corren todo el tiempo: actualización del EPG, copias programadas, renovación de certificados, revisión de la licencia;
- las apps de los clientes consultan la API a menudo, así que cada arranque en frío lo notaría quien está mirando.

Ejecuta el control como un proceso normal y continuo: una VPS, un contenedor en Fly.io o Railway, o Kubernetes.

### Nodes en las grandes nubes

AWS, Google Cloud y Azure cobran por el tráfico que sale de su red, unos US$0,05-0,09 por GB. Con 300 TB al mes son unos US$15.000-27.000 por un solo node ocupado. Un servidor dedicado con el mismo tráfico incluido cuesta una pequeña parte de eso. Deja los nodes en proveedores que incluyen el ancho de banda.

## Todo en la misma región

Pon el control, PostgreSQL y Redis en la misma región, mejor en el mismo centro de datos.

- Cada reproducción espera a Redis (un cupo de conexión por cliente). Mantenlo por debajo de unos 5 ms del control.
- Muchas pantallas del panel hacen varias consultas a Postgres. Mantenlo por debajo de unos 20 ms, o el panel se siente lento. El control deja un aviso en el log cuando está más lejos.

Una base de datos gratis en otro continente no sale gratis: tus clientes y tus administradores la pagan en tiempo de espera.

## Consejos para PostgreSQL gestionado

- Exige TLS: `sslmode=require` como mínimo, `verify-full` cuando el proveedor da un archivo de CA.
- En Neon, desactiva scale to zero en producción. Usa el host con pool (`-pooler`) para la app y el host directo para las migraciones. El control encuentra el host directo solo. Ver [External Postgres and Redis](/guides/external-database) (en inglés).
- Detrás de cualquier otro pooler en modo transacción, indica también la dirección directa.

## Consejos para Redis gestionado

- Redis en la VPS del control es lo más barato y lo más rápido. No necesita persistencia.
- El control usa scripts Lua (`EVAL`). Elige un servicio que los permita.
- Los planes que cobran por comando, como Upstash, parecen baratos al principio. Cada reproducción y cada heartbeat es un comando, así que la factura crece con los clientes. Los planes que cobran por memoria son más fáciles de prever.

## Ver también

- [Recommended architecture](/explanation/recommended-architecture) (en inglés)
- [External Postgres and Redis](/guides/external-database) (en inglés)
- [Panel on Cloudflare Pages](/guides/cloudflare-pages) (en inglés)
