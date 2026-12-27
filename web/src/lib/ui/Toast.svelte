<script lang="ts">
	import { toast } from '#lib/toast.svelte.ts';
	import Icon from '#lib/ui/Icon.svelte';

	const SWIPE_PX = 24;
	let startY: number | null = null;

	function down(e: PointerEvent & { currentTarget: HTMLDivElement }) {
		// Capturing on a button would swallow its click.
		if ((e.target as Element).closest('button')) return;
		startY = e.clientY;
		e.currentTarget.setPointerCapture(e.pointerId);
	}

	function up(e: PointerEvent) {
		if (startY !== null && startY - e.clientY > SWIPE_PX) toast.clear();
		startY = null;
	}
</script>

<!-- Always mounted so screen readers pick the text up when it changes. Closes with its X or a swipe up. -->
<!-- svelte-ignore a11y_no_static_element_interactions -- the swipe is a shortcut; the X button is the accessible way -->
<div class="box banner" class:shown={toast.text !== ''} onpointerdown={down} onpointerup={up} onpointercancel={() => (startY = null)}>
	<p class="toast" class:shown={toast.text !== ''} role="status" aria-live="polite">{toast.text}</p>
	{#if toast.action}
		<button type="button" class="act" onclick={() => toast.act()}>{toast.action.label}</button>
	{/if}
	<button type="button" class="close" aria-label="Fechar aviso" onclick={() => toast.clear()}><Icon name="close" size={18} /></button>
</div>

<style>
	/* R5.4: an in-app notification banner, full width under the status bar, not a pill. */
	.box {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-4);
		position: fixed;
		z-index: 120;
		top: calc(env(safe-area-inset-top) + var(--space-2));
		left: var(--space-3);
		right: var(--space-3);
		margin: 0;
		padding: var(--space-3) var(--space-4);
		border-radius: 16px;
		/* Black with a light edge: it reads on the white Library and on the dark screens alike. */
		background: var(--color-text-light);
		color: var(--color-text-dark);
		border: 1px solid rgb(255 255 255 / 0.28);
		box-shadow: 0 8px 24px rgb(0 0 0 / 0.35);
		font-size: var(--size-body);
		font-weight: 600;
		text-align: left;
		pointer-events: none;
		/* The swipe belongs to the banner, not to the page scroll. */
		touch-action: none;
		user-select: none;
		opacity: 0;
		visibility: hidden;
		translate: 0 -24px;
		transition:
			opacity 180ms ease-out,
			translate 180ms ease-out,
			visibility 0s linear 180ms;
	}

	.box.shown {
		pointer-events: auto;
	}

	.toast {
		flex: 1;
		margin: 0;
	}

	.close {
		display: grid;
		place-items: center;
		flex: none;
		width: var(--layout-touch-min);
		height: var(--layout-touch-min);
		margin: calc(var(--space-3) * -1) calc(var(--space-3) * -1) calc(var(--space-3) * -1) calc(var(--space-2) * -1);
		padding: 0;
		border: 0;
		border-radius: var(--radius-pill);
		background: transparent;
		color: inherit;
		cursor: pointer;
	}

	.act {
		min-height: 32px;
		padding: 0 var(--space-3);
		border: 0;
		border-radius: var(--radius-pill);
		background: var(--color-text-dark);
		color: var(--color-text-light);
		font: inherit;
		cursor: pointer;
	}

	.box.shown {
		opacity: 1;
		visibility: visible;
		translate: 0 0;
		transition-delay: 0s;
	}

	@media (prefers-reduced-motion: reduce) {
		.box {
			transition: none;
		}
	}
</style>
