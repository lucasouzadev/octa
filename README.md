# octa

[![ci](https://github.com/lucasouzadev/octa/actions/workflows/ci.yml/badge.svg)](https://github.com/lucasouzadev/octa/actions/workflows/ci.yml)
[![Licença: MIT](https://img.shields.io/badge/licen%C3%A7a-MIT-blue.svg)](LICENSE)
![Svelte 5](https://img.shields.io/badge/Svelte-5-ff3e00)
![Go](https://img.shields.io/badge/Go-API-00add8)
![PWA](https://img.shields.io/badge/PWA-local--first-5a0fc8)

**Cole um link, ganhe um player.** O octa é uma biblioteca de vídeos feita só de links: YouTube, Shorts, Reels, TikTok e arquivos de vídeo. Você organiza os links; os vídeos continuam nos players de origem. O app avisa quando um deles sai do ar.

**Experimente:** https://web-chi-nine-h1xmk9enwg.vercel.app (instale como app pelo navegador do celular)

**Quero usar:** [primeiros passos](#primeiros-passos) · [dados e privacidade](#dados-e-privacidade)
**Quero explorar o código:** [guia de engenharia](docs/ENGINEERING.md) · [contribuir](CONTRIBUTING.md) · [validação atual](docs/MVP_STATUS.md)

> **In English:** octa is a video library built only from links. Paste a YouTube, Shorts, Instagram Reels, TikTok or direct video URL and get a player; group videos into collections and binge them in sequence. Nothing is uploaded, downloaded or re-hosted, and the library lives on the device (IndexedDB, no accounts). A small stateless Go API resolves links and checks whether they are still alive; the UI is a Svelte 5 + SvelteKit PWA with spot 3D (Threlte). Product docs and ADRs are in English under [`docs/`](docs/).

| Biblioteca | Coleção (3D) | Desktop |
| :---: | :---: | :---: |
| <img src="docs/screenshots/biblioteca.png" width="210" alt="Biblioteca com uma coleção em leque de miniaturas"> | <img src="docs/screenshots/colecao.png" width="210" alt="Coleção como uma pilha de telas inclinadas, com o botão Assistir em sequência"> | <img src="docs/screenshots/desktop.png" width="420" alt="A mesma coleção em tela de desktop"> |

<sub>Capturas feitas com dados de exemplo (títulos fictícios e capas em degradê).</sub>

## Primeiros passos

1. Abra o app e escolha **Colar um link**. Se quiser apenas conhecer o player, use **Ver um exemplo sem salvar nada**: a demonstração não abre nem altera sua biblioteca.
2. Salve seu vídeo e use **Mover** para colocá-lo numa coleção. Favoritos e Assistidos aparecem quando você marca algum vídeo.
3. Em **Organizar → Dados**, exporte a biblioteca em JSON. Esse arquivo permite restaurar os links em outro navegador/aparelho.

Para instalar, use **Instalar app** no menu do Chrome/Android ou **Compartilhar → Adicionar à Tela de Início** no Safari/iOS. Os nomes das opções dependem do navegador. O guia dentro do app em `/help` explica instalação, backup e limites; `/demo` é um exemplo isolado de reprodução.

## Dados e privacidade

Não há conta nem sincronização automática: links, coleções e progresso ficam no IndexedDB deste navegador. Limpar os dados do site ou trocar de aparelho pode removê-los; exporte uma cópia antes. A importação aceita JSON do octa de até 10 MiB, 20 mil vídeos e 2 mil coleções; dados já existentes vencem conflitos e importar o mesmo arquivo não duplica vídeos.

A API recebe o link para buscar metadados e conferir disponibilidade. A reprodução se conecta à plataforma ou ao arquivo de origem, sujeita às permissões e à privacidade desse provedor. O octa não envia arquivos de vídeo, não re-hospeda mídia e não contorna restrições de login/incorporação. Offline, a interface e a biblioteca podem abrir; reproduzir vídeos exige rede.

## O que faz

- **Cola e assiste:** YouTube (longo e Shorts), Instagram Reels, TikTok e vídeo direto (`.mp4`, `.webm`, HLS). Qualquer outro link recebe um aviso claro e nada é salvo.
- **Coleções:** agrupe vídeos, reordene arrastando, busque por título e autor, marque como assistido ou favorito e assista uma coleção inteira em sequência.
- **Saúde do link:** o app confere os links em lote e mostra quando um vídeo morreu, ficou restrito ou saiu do ar, sem apagar nada sozinho.
- **Local-first:** a biblioteca fica no aparelho (IndexedDB). Sem conta, sem servidor guardando seus links. Exporta e importa em JSON.
- **PWA:** instala na tela inicial, funciona o casco offline e recebe links pelo menu de compartilhar (onde o sistema permite).
- **3D pontual:** miniaturas em leque e telas inclinadas em WebGL (Threlte), com versão CSS para quem prefere menos movimento ou tem aparelho fraco.

## Destaques técnicos

- **Links, nunca mídia:** a API devolve só metadados e a URL do player oficial. Não baixa, não transcodifica, não faz proxy de vídeo ([ADR-0002](docs/adr/0002-links-only-no-media.md)).
- **API Go sem estado, endurecida contra SSRF:** só http/https, só IPs públicos (conferidos depois do DNS e a cada redirecionamento), até 3 redirecionamentos, 5 s de timeout e 1 MB de corpo. Veja [Segurança](docs/architecture/ARCHITECTURE.md).
- **Vetores de teste compartilhados** (`testdata/urls.json`) garantem que o parser de URLs em Go e em TypeScript se comportam igual.
- **Orçamento de peso:** JS principal na casa dos 58 KB gzip (medido em nov/2026); o 3D carrega em um chunk à parte, só em aparelho capaz.
- **Testes verificáveis:** testes unitários na API e na web e E2E com Playwright em três larguras (celular, tablet e desktop). [Estado e limites da validação](docs/MVP_STATUS.md); os players externos são simulados no E2E.

## Como rodar

Precisa de Go 1.21 ou mais novo (o toolchain certo baixa sozinho), Node 22 e pnpm.

```bash
# terminal 1: API em :8080
cd api && go run ./cmd/api

# terminal 2: PWA em :5173 (o /api é repassado para a API)
cd web && pnpm install && pnpm dev --host
```

- Desktop: http://localhost:5173
- Celular na mesma rede Wi-Fi: `http://<IP do seu computador>:5173`
- Testes: `cd api && go test ./...` · `cd web && pnpm test && pnpm check` · `cd web && pnpm exec playwright install chromium && pnpm test:e2e`
- Chromium já instalado: `cd web && CHROME_PATH=/caminho/do/chromium pnpm test:e2e`. Não desative segurança web para testar a CSP.

## Estrutura

```text
octa/
├── api/        serviço Go: resolve links e confere se estão vivos (sem estado)
│   └── internal/  cache, fetch (SSRF), httpapi, provider (YouTube, Instagram, TikTok…), resolve
├── web/        PWA em Svelte 5 + SvelteKit (estático), biblioteca no IndexedDB
├── testdata/   vetores de URLs usados por Go e TypeScript
└── docs/       produto, arquitetura, design, ADRs e status
```

## Documentação

[`SPEC`](docs/product/SPEC.md) (o que e por quê) · [`ARCHITECTURE`](docs/architecture/ARCHITECTURE.md) (contrato da API, dados, segurança) · [`PROVIDERS`](docs/architecture/PROVIDERS.md) (regras por plataforma) · [`DESIGN`](docs/design/DESIGN.md) (sistema visual) · [`ADRs`](docs/adr/) (decisões) · [`STATUS`](docs/STATUS.md) (o que está pronto e o que falta).

O projeto foi feito com o fluxo de trabalho do [agent-kit](https://github.com/lucasouzadev/agent-kit-skill); as regras para agentes estão em [`AGENTS.md`](AGENTS.md).

## Status e roadmap

MVP funcional: colar, resolver, organizar em coleções e assistir, com saúde do link, PWA e exportação. A lista detalhada, com o que foi provado e o que não, está em [`docs/STATUS.md`](docs/STATUS.md).

O projeto segue ativo, em fechamento de MVP. Esta branch acrescenta exemplo isolado, ajuda de instalação/backup, recuperação de armazenamento temporariamente indisponível e validações de importação. O que foi executado está em [`MVP_STATUS`](docs/MVP_STATUS.md); merge e publicação são etapas separadas.

- [ ] Ícone final do app (hoje há um provisório).
- [ ] Decidir o cartão "Continuar assistindo" na tela inicial.
- [ ] Provar em aparelho real: instalação e share target no Android, drag no iPhone, sensor de inclinação.
- [ ] Limite de requisições por cliente na API (`CLIENT_IP_HEADER`) depois de testar em rede 4G.
- [ ] Prévias da Vercel apontando para a API (`VITE_API_BASE`).

## Autoria e contribuição

Projeto pessoal de **Lucas Souza**, desenvolvido com apoio de ferramentas de IA. As decisões de produto, arquitetura, validação e limites estão registradas neste repositório. Para investigar uma decisão, comece pelo [guia técnico](docs/ENGINEERING.md); para propor uma mudança, veja [CONTRIBUTING](CONTRIBUTING.md). Bugs e sugestões são bem-vindos, sem promessa de prazo de atendimento.

## Licença

[MIT](LICENSE) © 2026 Lucas Souza.
