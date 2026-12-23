<script lang="ts">
	// Illustrations for empty states. All are filled shapes: a fan of three cards, a single card,
	// a magnifier over two cards, a card falling into a bin. Cards and glass take currentColor and
	// the screen color; the bin is black on purpose, it only appears on the orange screen.
	let { kind, size = 168 }: { kind: 'library' | 'collection' | 'search' | 'trash'; size?: number } = $props();
</script>

<svg
	class="illustration"
	viewBox="0 0 200 140"
	width={size}
	height={(size * 140) / 200}
	fill="none"
	stroke="currentColor"
	stroke-width="2.5"
	stroke-linecap="round"
	stroke-linejoin="round"
	aria-hidden="true"
	focusable="false"
	data-kind={kind}
>
	<!-- One system: a 16:9 screen with a play mark, and a single idea carries the meaning. -->
	{#if kind === 'library'}
		<!-- A fan of three cards, the front one ready to play. -->
		<g transform="translate(100 117) scale(0.85)" stroke="none">
			<rect data-part="card" x="-78" y="-112" width="156" height="104" rx="16" fill="#d9d9d9" transform="rotate(-17)" />
			<rect data-part="card" x="-78" y="-112" width="156" height="104" rx="16" fill="#9a9a9a" transform="rotate(13)" />
			<rect data-part="card" x="-90" y="-100" width="180" height="120" rx="18" fill="currentColor" />
			<path d="M-16 -60l34 20l-34 20z" fill="var(--color-bg-light)" />
		</g>
	{:else if kind === 'collection'}
		<!-- One card alone: nothing stacked behind it yet. -->
		<g transform="translate(100 104) scale(0.85)" stroke="none">
			<rect data-part="card" x="-90" y="-100" width="180" height="120" rx="18" fill="currentColor" />
			<path d="M-16 -60l34 20l-34 20z" fill="var(--color-bg-dark)" />
		</g>
	{:else if kind === 'trash'}
		<!-- A card tipping into a filled bin. -->
		<g stroke="none">
			<g transform="rotate(24 112 36)">
				<rect data-part="card" x="78" y="14" width="68" height="44" rx="10" fill="#fff" />
				<path d="M105 27l17 9l-17 9z" fill="#111" />
			</g>
			<g data-part="bin" fill="#111">
				<rect x="54" y="68" width="92" height="12" rx="6" />
				<path d="M62 84h76l-6 44a8 8 0 0 1 -8 7h-48a8 8 0 0 1 -8 -7z" />
			</g>
			<path d="M84 94v30M100 94v30M116 94v30" stroke="#fff" stroke-width="5" opacity="0.35" />
		</g>
	{:else}
		<!-- A magnifying glass with a play mark, over two cards it did not match. -->
		<g stroke="none">
			<rect data-part="card" x="30" y="30" width="92" height="62" rx="12" fill="#d9d9d9" transform="rotate(-12 76 61)" />
			<rect data-part="card" x="84" y="40" width="92" height="62" rx="12" fill="#9a9a9a" transform="rotate(11 130 71)" />
		</g>
		<circle cx="98" cy="68" r="34" fill="var(--color-bg-light)" stroke-width="10" />
		<path d="M124 94 L148 118" stroke-width="14" />
		<path d="M89 53 L115 68 L89 83 Z" fill="currentColor" stroke="none" />
	{/if}
</svg>

<style>
	.illustration {
		display: block;
		max-width: 100%;
		opacity: 0.9;
	}
</style>
