<script lang="ts">
	import Cinema from '#lib/ui/Cinema.svelte';
	import type { Video } from '#lib/db/library.ts';
	import { parseLink } from '#lib/providers/parse.ts';

	const url = 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4';
	const ref = parseLink(url);
	// Read-only example: no library call, progress callback or saved identifiers.
	const example: Video = {
		...ref, id: 'demo-flower', url, title: 'Um pequeno cinema, só de links',
		health: 'unknown', deadStreak: 0, favorite: false,
		createdAt: '2026-12-12T00:00:00Z', updatedAt: '2026-12-12T00:00:00Z'
	};
</script>

<svelte:head><title>Um exemplo · octa</title><meta name="description" content="Experimente o player do octa sem salvar nada na sua biblioteca." /></svelte:head>

<main class="on-dark">
	<header><a href="/">← Minha biblioteca</a><span>EXEMPLO</span></header>
	<h1>Seu link vira cinema.</h1>
	<p>Use os controles do próprio vídeo. Este exemplo não salva vídeos, progresso ou coleções na sua biblioteca.</p>
	<div class="example-player"><Cinema video={example} /></div>
	<p class="credit">Vídeo de exemplo CC0 disponibilizado pela MDN. Ele é reproduzido da origem; o octa não guarda a mídia.</p>
	<nav aria-label="Próximos passos"><a href="/add">Colar meu primeiro link</a><a href="/help">Como funciona</a></nav>
</main>

<style>
	main { min-height: 100svh; background: var(--color-bg-dark); color: var(--color-text-dark); padding: max(24px, env(safe-area-inset-top)) 24px max(32px, env(safe-area-inset-bottom)); }
	header, nav { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 20px; }
	header, h1, p, nav { max-width: 800px; margin-inline: auto; }
	header { margin-bottom: 48px; }
	header span, .credit { color: var(--color-muted-on-dark); font-size: var(--size-meta); }
	h1 { font-family: var(--font-display); font-weight: 400; font-size: clamp(32px, 5vw, 56px); }
	p { line-height: 1.6; margin-block: 20px; }
	a { color: inherit; text-underline-offset: 5px; padding-block: 12px; }
	.example-player { display: flex; flex-direction: column; height: clamp(240px, 56vw, 570px); max-width: 960px; margin: 28px auto; gap: 12px; }
	nav { justify-content: flex-start; margin-top: 28px; }
</style>
