<script lang="ts">
	// Illustrations for empty states. Library and collection are filled cards (a fan of three, a
	// single one); search and trash are line art, one stroke. The main shape is currentColor and
	// its play mark takes the screen color, so they sit on light and dark screens alike.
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
		<!-- A hand lets go of a player; it drops into a trash can. Dashed line = the throw. -->
		<g transform="translate(-4 14) rotate(38 40 100)">
			<path d="M20 118 V62 a5 5 0 0 1 10 0 V82 H32 V54 a5 5 0 0 1 10 0 V82 H44 V58 a5 5 0 0 1 10 0 V82 H56 V68 a5 5 0 0 1 10 0 V102 Q66 118 52 118 Z" />
			<path d="M20 98 Q8 94 6 82 a4.5 4.5 0 0 1 9 -2 L22 92" />
		</g>
		<g transform="rotate(18 112 34)">
			<rect x="92" y="18" width="44" height="28" rx="6" />
			<path d="M108 25 V39 L120 32 Z" />
		</g>
		<path d="M82 62 Q90 44 90 30" stroke-dasharray="2 7" />
		<path d="M128 84 H184" />
		<path d="M146 84 V77 H166 V84" />
		<path d="M133 92 L138 130 H174 L179 92" />
		<path d="M150 100 V122 M156 100 V122 M162 100 V122" />
	{:else}
		<!-- A magnifying glass, a screen it did not find. -->
		<rect x="116" y="24" width="68" height="44" rx="8" />
		<path d="M142 36 V56 L158 46 Z" />
		<circle cx="62" cy="62" r="30" />
		<path d="M84 84 L112 112" />
		<path d="M52 62 H72" />
	{/if}
</svg>

<style>
	.illustration {
		display: block;
		max-width: 100%;
		opacity: 0.9;
	}
</style>
