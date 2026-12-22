# Analytics (PostHog) — octa

Projeto PostHog: **octa** (fuso America/Sao_Paulo, "Discard client IP data" ligado).
Código: `web/src/lib/observability/` (`events.ts` é a lista fechada; `analytics.ts` envia; `privacy.ts` filtra).
Pessoa = id anônimo do aparelho. Sem `identify`, autocapture, gravação de sessão, surveys ou scripts externos.

| Evento | Quando | Propriedades |
|---|---|---|
| `app_opened` | o app carrega | `standalone` (bool: aberto como app instalado) |
| `$pageview` | cada navegação | `$current_url`/`$pathname` = rota template (`/v/[id]`, `/c/[id]`), nunca a URL |
| `video_saved` | um link novo entra na biblioteca | `provider`: youtube, shorts, reels, tiktok, direct |
| `video_played` | o player abre um vídeo | `provider` |
| `collection_created` | uma coleção é criada | — |
| `observability_test` | `?obs-test=1` fora de production | — |

Toda propriedade global: `app` (`octa`), `app_env` (production/preview), `release`. O PostHog é um projeto único para os 5 apps (o plano permite 1 projeto): filtre sempre por `app`.
Nunca: URL ou título de vídeo, nome de coleção, texto digitado, IP, referrer externo, UTM.
Evento novo = linha nova aqui + tipo em `events.ts` + teste em `privacy.spec.ts`.
