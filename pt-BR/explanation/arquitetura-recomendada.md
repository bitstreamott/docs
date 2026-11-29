# Arquitetura recomendada

O Bitstream roda em um servidor ou em muitos. Esta página diz o que colocar onde e por quê. A versão completa, com os detalhes técnicos, está em inglês: [Recommended architecture](/explanation/recommended-architecture).

## Três tamanhos

**Pequeno: um servidor.** `--role both`, só para laboratório de testes. Pico de streaming deixa o painel lento e uma falha para tudo.

**Médio: control mais nodes (recomendado para começar).** Um servidor com `--role control` (Postgres e Redis locais) e um ou mais servidores com `--role node`.

**Grande: réplicas e serviços gerenciados.** Duas ou mais réplicas do `bs-control` atrás de um balanceador, Postgres gerenciado (TLS, PgBouncer opcional) e Redis na mesma região, painel no Cloudflare Pages. Os nodes continuam em servidores próprios.

Com pouco dinheiro? [Implantação de baixo custo](/pt-BR/explanation/low-cost-deployment) mostra onde cada parte pode ficar gastando pouco, e o que não funciona.

## Plano de domínios

| Papel | Exemplo | Proxy da Cloudflare |
|---|---|---|
| Painel admin | `painel.minhamarca-admin.com` | Ligado |
| API admin | o mesmo host, ou `api.minhamarca-admin.com` com o painel no Pages | Ligado |
| Painel de revenda (opcional) | `revenda.minhamarca-tv.com` | Ligado |
| API de clientes (apps) | `tv.minhamarca-tv.com` | Ligado |
| Streaming (cada node) | `edge1.minhamarca-cdn.com` | **Desligado** |

- No mínimo 2 domínios registráveis: admin, e clientes mais streaming.
- O ideal são 3: admin, API de clientes e streaming.
- O assistente de instalação tem o passo Domínios. Em Configurações, Domínios você revisa o plano, verifica o DNS e cria os registros pela Cloudflare.
- Avisos nunca bloqueiam. Só é recusado o que não funciona: painel e API em sites diferentes, porque o cookie de login não seria enviado.

Com o plano salvo, o control separa por host: a API admin só responde nos hosts admin e de revenda, a API de clientes não responde nos hosts admin (uma opção religa para apps antigos) e o painel não é servido no host de clientes. IPs e `localhost` nunca são bloqueados.

## Por que os nodes não rodam no Kubernetes

Rede (milhares de conexões longas no IP público, sem NAT extra), ajustes de kernel por máquina, disco local grande para timeshift e VOD, e a placa de rede dedicada. O control é um app web sem estado e cabe bem no Kubernetes. Os nodes cabem em servidores comuns.
