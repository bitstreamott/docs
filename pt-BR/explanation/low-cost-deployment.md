# Implantação de baixo custo

O Bitstream não precisa de um servidor grande. Cada parte pode ficar onde custa menos. Esta página mostra onde cada parte cabe, o que não funciona e por quê.

::: warning Os preços mudam
Todos os preços aqui são aproximados, em dólares, na data em que foram escritos. Os provedores mudam preços e planos gratuitos com frequência. Confira antes de contratar. Os nomes são exemplos, não recomendações.
:::

## Onde cada parte pode ficar

| Parte | Onde | Cerca de |
|---|---|---|
| Painel (SPA) | Cloudflare Pages. Veja [Panel on Cloudflare Pages](/guides/cloudflare-pages) (em inglês). | Grátis |
| Edges do painel | VPS pequenas e descartáveis na frente do painel. Se uma for bloqueada ou atacada, troque por outra. | US$3-5 por mês cada |
| `bs-control` | Uma VPS pequena (Hetzner, Contabo) ou Fly.io, Railway. | US$5-10 por mês |
| PostgreSQL | Gerenciado: Neon, Aiven, Supabase, DigitalOcean. Ou na VPS do control. | Grátis até cerca de US$20-50 por mês |
| Redis | Na VPS do control (o mais barato) ou gerenciado: Aiven Valkey, Redis Cloud. | Grátis até cerca de US$10 por mês |
| `bs-node` | Servidores dedicados com muita banda incluída. | Este é o custo de verdade |

Tudo acima da última linha é pequeno. O tráfego de vídeo é a conta. Um node que envia 1 Gbps o mês inteiro move cerca de 300 TB. Escolha os servidores dos nodes pelo tráfego incluído e pela velocidade da porta, não pela CPU.

## O que não funciona

### O control em serverless

Lambda, Workers, Vercel e plataformas parecidas rodam o código a cada requisição e param depois. O control não se encaixa nisso:

- os nodes mantêm conexões longas abertas com o control (o canal dos nodes na porta 8443);
- tarefas em segundo plano rodam o tempo todo: atualização do EPG, backups agendados, renovação de certificados, verificação da licença;
- os apps dos clientes consultam a API com frequência, então cada partida a frio seria sentida por quem assiste.

Rode o control como um processo normal e contínuo: uma VPS, um contêiner no Fly.io ou Railway, ou Kubernetes.

### Nodes nas grandes nuvens

AWS, Google Cloud e Azure cobram pelo tráfego que sai da rede deles, cerca de US$0,05-0,09 por GB. Com 300 TB por mês, isso dá cerca de US$15.000-27.000 para um único node ocupado. Um servidor dedicado com o mesmo tráfego incluído custa uma pequena parte disso. Deixe os nodes em provedores que incluem a banda.

## Tudo na mesma região

Coloque o control, o PostgreSQL e o Redis na mesma região, de preferência no mesmo data center.

- Cada play espera pelo Redis (uma vaga de conexão por cliente). Mantenha abaixo de cerca de 5 ms do control.
- Muitas telas do painel fazem várias consultas no Postgres. Mantenha abaixo de cerca de 20 ms, senão o painel fica lento. O control mostra um aviso no log quando está mais longe.

Um banco grátis em outro continente não sai de graça: seus clientes e seus administradores pagam em tempo de espera.

## Dicas para PostgreSQL gerenciado

- Exija TLS: `sslmode=require` no mínimo, `verify-full` quando o provedor fornece um arquivo de CA.
- No Neon, desligue o scale to zero em produção. Use o host com pool (`-pooler`) para o app e o host direto para as migrações. O control encontra o host direto sozinho. Veja [External Postgres and Redis](/guides/external-database) (em inglês).
- Atrás de qualquer outro pooler em modo de transação, informe também o endereço direto.

## Dicas para Redis gerenciado

- Redis na VPS do control é o mais barato e o mais rápido. Não precisa de persistência.
- O control usa scripts Lua (`EVAL`). Escolha um serviço que permita.
- Planos cobrados por comando, como o Upstash, parecem baratos no começo. Cada play e cada heartbeat é um comando, então a conta cresce com os clientes. Planos cobrados por memória são mais fáceis de prever.

## Veja também

- [Arquitetura recomendada](/pt-BR/explanation/arquitetura-recomendada)
- [External Postgres and Redis](/guides/external-database) (em inglês)
- [Panel on Cloudflare Pages](/guides/cloudflare-pages) (em inglês)
