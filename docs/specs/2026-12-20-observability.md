# octa — Observabilidade padrão (Sentry + PostHog)

Status: PROPOSTA (2026-12-20), APROVADA pelo dono em 2026-12-20. Entrega: PWA (Vercel) + API (Render). Sem build nativo.

## Partes
| Parte | SDK | Projeto Sentry |
|---|---|---|
| `web/` (SvelteKit estático, PWA) | `@sentry/sveltekit` 11.28 (só cliente: `hooks.client.ts`) + `posthog-js` 1.467 (build `no-external`) | `octa-web` (novo) |
| `api/` (Go, Render) | `github.com/getsentry/sentry-go` v0.50.1 + `sentryhttp` | `octa-api` (novo) |

## Decisões específicas
- Invariante "a API não guarda log de URL": o link colado nunca vai para evento. Transação da API = rota template (`/v1/resolve`), sem query; `BeforeSend` apaga `Request` inteiro. Erros de provider saem só com o código (`unsupported_url`, `timeout`...).
- PWA: nenhum título de vídeo, URL de vídeo ou nome de coleção em evento. `video_saved` leva só o provider (youtube|shorts|reels|tiktok|direct).
- CSP: `connect-src https:` já cobre Sentry e PostHog; nenhum script externo é carregado (surveys/recorder desligados).
- Versões verificadas no registry em 2026-12-20 (regra 11).

## Eventos
`app_opened`, `$pageview`, `video_saved` (`provider`), `video_played` (`provider`), `collection_created`.

## Variáveis
Vercel (Production e Preview): `VITE_SENTRY_DSN`, `VITE_POSTHOG_KEY`, `SENTRY_AUTH_TOKEN` (secreto). Render (API): `SENTRY_DSN`, `SENTRY_ENVIRONMENT=production`.

## Contrato comum (igual nos 5 projetos: Dialetto, Monologue, Cmovee, Octa, Sonata)

### Perguntas que a telemetria responde
1. O app quebrou para alguém? Em qual release, ambiente e linha do código?
2. O que ficou lento (abertura, troca de tela, chamada à API)?
3. As pessoas abrem o app, navegam e fazem as 2–3 ações principais?

Tudo abaixo serve a uma dessas perguntas. O resto não é coletado.

### Sentry (org `lucasouza`, time `lucasouza-team`)
- Um projeto por parte, nome `<app>-<plataforma>`; os que já existem são reaproveitados (`monologue-mobile`, `dialetto-web`).
- Ligado: erros, tracing (amostra 20% em production, 100% em preview) e logs (`enableLogs`, só chamadas explícitas do logger com mensagem fixa; nada de `console` capturado).
- Todo evento leva `release` e `environment` (`production` | `preview`). Web: `VERCEL_ENV` no build (`production` → production, resto → preview) e release `<app>-<plataforma>@<versão>+<sha curto>`. Expo: canal do EAS. Servidor: variável `SENTRY_ENVIRONMENT`, padrão `production`.
- Source maps (web) sobem no build com `@sentry/vite-plugin` e são apagados do bundle publicado depois do upload. Sem `SENTRY_AUTH_TOKEN` o build passa e só não sobe. Expo: plugin `@sentry/react-native/expo` + Metro; EAS sobe source maps e dSYMs.
- Desligado: Session Replay, screenshots, view hierarchy, `sendDefaultPii`, IP do usuário, breadcrumbs de console e de digitação, cabeçalhos/corpo de requisição. `beforeSend`/`beforeSendTransaction`/`beforeSendLog` apagam `user`, `request`, query string e hash de URLs, e trocam ids/slugs da rota por marcadores.
- Sem DSN (dev, testes, forks, CI) o SDK nem inicia.

### PostHog
- Um projeto do PostHog por app, fuso `America/Sao_Paulo`, host US (`https://us.i.posthog.com`).
- `autocapture` desligado, gravação de sessão desligada, surveys/toolbar/heatmaps desligados, sem `identify`: a pessoa é só o id anônimo que o SDK gera no aparelho (`person_profiles: 'identified_only'`, nunca identificado). Nada de nome, e-mail, username ou conteúdo.
- Eventos só por um módulo `analytics` tipado: nome de evento fechado e propriedades por allow-list (números, enums, booleanos). URL/rota normalizada (sem query, hash, ids ou usernames) antes de sair.
- No painel (manual, pelo dono): ligar "Discard client IP data" em cada projeto.
- Sem chave o SDK nem inicia.

### Eventos mínimos
`app_opened` e `screen_viewed` (web: `$pageview`, rota normalizada) em todos, mais 2–3 ações do app. Lista viva em `docs/analytics.md`.

### Chaves (nunca no código nem no git)
| Onde | Variável | O que é |
|---|---|---|
| Build web (Vercel) / EAS | `*_SENTRY_DSN` (prefixo do bundler) | DSN do projeto Sentry |
| Build web (Vercel) / EAS | `*_POSTHOG_KEY` | chave pública do projeto PostHog |
| Build (Vercel/EAS), secreto | `SENTRY_AUTH_TOKEN` | token de org com `project:releases`, só para subir source maps/dSYMs |
| Servidor (Render/Fly/Cloudflare/Vercel Functions) | `SENTRY_DSN` | DSN do projeto da API |

### Teste
Em ambiente `preview`, abrir o app com `?obs-test=1` (Expo: link `monologue://obs-test` só em build não-production) dispara um erro `ObservabilityTestError` e um evento `observability_test`. Confirmar nos dois painéis por consulta (Sentry MCP / PostHog). Em production o gatilho não existe.
