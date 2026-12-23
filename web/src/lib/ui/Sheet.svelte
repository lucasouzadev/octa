<script module lang="ts">
	// The last control pressed outside a sheet: a menu opens beside it and focus returns to it.
	// Safari does not focus a clicked button, so document.activeElement is not enough.
	let pressed: HTMLElement | null = null;
	if (typeof window !== 'undefined') {
		window.addEventListener(
			'click',
			(e) => {
				const control = (e.target as Element).closest<HTMLElement>('button, a');
				if (control && !control.closest('dialog')) pressed = control;
			},
			true
		);
	}
</script>

<script lang="ts">
	import type { Snippet } from 'svelte';
	import { dragOffset, shouldDismiss } from '#lib/sheet.ts';

	// THE bottom sheet. Every sheet in the app uses this (sheet-rule.spec.ts enforces it):
	// handle, slide-up open, slide-down close, drag the handle or title down to close,
	// rubber band when pulled up, Esc and backdrop tap. Built on <dialog> for the focus
	// trap and the inert background. On large screens `large` turns it into a menu or a panel.
	let {
		open,
		title,
		onclose,
		crown,
		large,
		children
	}: {
		open: boolean;
		title: string;
		onclose: () => void;
		/** Optional preview that sits on the top edge, half above the sheet (decoration only). */
		crown?: Snippet;
		children: Snippet;
		/** On large screens: a menu beside the control that opened it, or a centered panel. */
		large?: 'menu' | 'panel';
	} = $props();

	const LARGE = '(min-width: 600px) and (min-height: 600px)';
	const GAP = 8;
	let wide = $state(false);
	const variant = $derived(large && wide ? large : 'sheet');
	let opener: HTMLElement | null = null;

	$effect(() => {
		const query = matchMedia(LARGE);
		const read = () => (wide = query.matches);
		read();
		query.addEventListener('change', read);
		return () => query.removeEventListener('change', read);
	});

	let dialog = $state<HTMLDialogElement>();
	let panel = $state<HTMLElement>();
	let phase = $state<'closed' | 'open' | 'closing'>('closed');
	let offset = $state(0);
	let dragging = $state(false);
	let timer: ReturnType<typeof setTimeout> | undefined;

	const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
	const CLOSE_MS = 300;

	function show() {
		clearTimeout(timer);
		if (!dialog) return;
		if (!dialog.open) {
			opener = pressed;
			dialog.showModal();
		}
		offset = 0;
		panel?.focus({ preventScroll: true });
		// Two frames so the browser paints the closed pose first and the slide can run.
		requestAnimationFrame(() => requestAnimationFrame(() => (phase = 'open')));
	}

	/** Slide out, then really close. `notify` is false when the parent already closed it. */
	function hide(notify: boolean) {
		if (!dialog?.open || phase === 'closing') return;
		phase = 'closing';
		offset = 0;
		clearTimeout(timer);
		timer = setTimeout(
			() => {
				dialog?.close();
				phase = 'closed';
				if (variant !== 'sheet' && opener?.isConnected) opener.focus({ preventScroll: true });
				if (notify) onclose();
			},
			reduced() ? 0 : CLOSE_MS
		);
	}

	$effect(() => {
		if (!dialog) return;
		if (open) show();
		else hide(false);
	});

	// The menu sits under its button, or above it when there is no room below.
	$effect(() => {
		if (!open || variant !== 'menu' || !dialog || !panel) return;
		const node = dialog;
		const content = panel;
		const place = () => {
			const anchor = opener?.getBoundingClientRect();
			if (!anchor) return;
			const width = node.offsetWidth;
			const height = content.offsetHeight;
			const below = anchor.bottom + GAP;
			const top = below + height <= innerHeight - GAP ? below : anchor.top - GAP - height;
			const left = Math.min(anchor.right - width, innerWidth - width - GAP);
			node.style.setProperty('--menu-top', `${Math.max(GAP, top)}px`);
			node.style.setProperty('--menu-left', `${Math.max(GAP, left)}px`);
		};
		place();
		addEventListener('resize', place);
		return () => removeEventListener('resize', place);
	});

	// iOS keeps the page size when the keyboard opens: follow the visible area instead.
	$effect(() => {
		const view = window.visualViewport;
		if (!view || !dialog || !open) return;
		const node = dialog;
		const fit = () => {
			const covered = Math.max(0, innerHeight - view.height - view.offsetTop);
			node.style.setProperty('--visible-height', `${view.height}px`);
			node.style.setProperty('--covered', `${covered}px`);
		};
		fit();
		view.addEventListener('resize', fit);
		view.addEventListener('scroll', fit);
		return () => {
			view.removeEventListener('resize', fit);
			view.removeEventListener('scroll', fit);
		};
	});

	let startY = 0;
	let lastY = 0;
	let lastT = 0;
	let velocity = 0;

	function down(e: PointerEvent) {
		if (e.button !== 0 || phase !== 'open' || variant !== 'sheet') return;
		(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
		dragging = true;
		startY = lastY = e.clientY;
		lastT = e.timeStamp;
		velocity = 0;
	}

	function move(e: PointerEvent) {
		if (!dragging) return;
		const dt = e.timeStamp - lastT;
		if (dt > 0) velocity = (e.clientY - lastY) / dt;
		lastY = e.clientY;
		lastT = e.timeStamp;
		offset = dragOffset(e.clientY - startY);
	}

	function up() {
		if (!dragging) return;
		dragging = false;
		if (shouldDismiss(offset, panel?.offsetHeight ?? 0, velocity)) hide(true);
		else offset = 0;
	}
</script>

<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_noninteractive_element_interactions -->
<dialog
	bind:this={dialog}
	class="sheet on-dark"
	data-state={phase}
	data-variant={variant}
	aria-label={title}
	oncancel={(e) => {
		e.preventDefault();
		hide(true);
	}}
	onclick={(e) => {
		if (e.target === dialog) hide(true);
	}}
>
	<div class="rise" class:dragging style={`--drag: ${offset}px`}>
		<!-- Outside the panel: the panel scrolls, and a scroll area would clip the half above the edge. -->
		{#if crown && variant !== 'menu'}<div class="crown" aria-hidden="true">{@render crown()}</div>{/if}
		<div class="panel" class:crowned={!!crown} bind:this={panel} tabindex="-1">
			{#if crown && variant === 'menu'}<div class="inset" aria-hidden="true">{@render crown()}</div>{/if}
			<div
				class="grab"
				role="presentation"
				onpointerdown={down}
				onpointermove={move}
				onpointerup={up}
				onpointercancel={up}
			>
				<span class="handle"></span>
				<h2>{title}</h2>
			</div>
			<div class="body">{@render children()}</div>
		</div>
	</div>
</dialog>

<style>
	.sheet {
		border: none;
		padding: 0;
		margin: auto auto var(--covered, 0px);
		width: 100%;
		max-width: var(--layout-content-max);
		max-height: none;
		background: transparent;
		color: var(--color-text-dark);
		overflow: visible;
	}

	.sheet::backdrop {
		background: rgb(0 0 0 / 0);
		transition: background 300ms ease-out;
	}

	.sheet[data-state='open']::backdrop {
		background: rgb(0 0 0 / 0.6);
	}

	/* Moves as one: the panel and the crown slide and drag together. */
	.rise {
		position: relative;
		--crown-half: 56px;
		transform: translateY(calc(100% + var(--drag)));
		transition: transform 320ms cubic-bezier(0.2, 0.8, 0.2, 1);
		will-change: transform;
	}

	.sheet[data-state='open'] .rise {
		transform: translateY(var(--drag));
	}

	.rise.dragging {
		transition: none;
	}

	.panel {
		background: var(--color-surface-dark);
		border-radius: var(--radius-card) var(--radius-card) 0 0;
		padding: 0 var(--space-5) calc(var(--space-6) + env(safe-area-inset-bottom));
		max-height: min(85dvh, var(--visible-height, 100dvh));
		overflow-y: auto;
		overscroll-behavior: contain;
		outline: none;
	}

	/* The lower half of the crown lives inside the sheet: leave room so nothing sits under it. */
	.panel.crowned {
		padding-top: var(--crown-half);
	}

	/* A 200x112 preview centered on the top edge. */
	.crown {
		position: absolute;
		z-index: 1;
		top: 0;
		left: 50%;
		translate: -50% -50%;
		pointer-events: none;
	}

	/* Generous grab zone: the handle and the title both drag. */
	.grab {
		touch-action: none;
		cursor: grab;
		padding: var(--space-3) var(--space-2) var(--space-2);
		margin-inline: calc(var(--space-5) * -1);
		padding-inline: calc(var(--space-5) + var(--space-2));
	}

	.handle {
		display: block;
		width: 40px;
		height: 5px;
		margin: 0 auto var(--space-4);
		border-radius: 3px;
		background: var(--color-muted-hint-on-dark);
	}

	h2 {
		font-family: var(--font-display);
		font-weight: 400;
		font-size: var(--size-h2);
		letter-spacing: -0.01em;
		padding-bottom: var(--space-2);
	}

	.body {
		display: flex;
		flex-direction: column;
		gap: var(--space-3);
	}

	/* Large screens: no slide and no drag, the surface fades in where it belongs. */
	.sheet[data-variant='panel'] {
		margin: auto;
		bottom: var(--covered, 0px);
		width: min(480px, calc(100% - var(--space-6) * 2));
	}

	.sheet[data-variant='menu'] {
		position: fixed;
		inset: var(--menu-top, 0px) auto auto var(--menu-left, 0px);
		margin: 0;
		width: 320px;
	}

	.sheet:not([data-variant='sheet']) .rise {
		transform: scale(0.96);
		opacity: 0;
		transition:
			transform 160ms ease-out,
			opacity 160ms ease-out;
	}

	.sheet:not([data-variant='sheet'])[data-state='open'] .rise {
		transform: none;
		opacity: 1;
	}

	.sheet:not([data-variant='sheet']) .panel {
		border-radius: var(--radius-card);
		padding-bottom: var(--space-5);
	}

	.sheet:not([data-variant='sheet']) .grab {
		touch-action: auto;
		cursor: default;
		padding-top: var(--space-5);
	}

	.sheet:not([data-variant='sheet']) .handle {
		display: none;
	}

	.sheet[data-variant='menu'][data-state='open']::backdrop {
		background: rgb(0 0 0 / 0.2);
	}

	.inset {
		display: flex;
		justify-content: center;
		padding-top: 12px;
	}

	.sheet[data-variant='menu'] .panel.crowned {
		padding-top: 0;
	}

	@media (prefers-reduced-motion: reduce) {
		.sheet:not([data-variant='sheet']) .rise,
		.sheet::backdrop,
		.rise {
			transition: none;
		}
	}
</style>
