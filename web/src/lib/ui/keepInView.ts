/**
 * When the keyboard opens, bring the focused field and the form's main button into what is still
 * visible. Scrolls only: nothing is docked and the layout does not change.
 */
export function keepInView(form: HTMLFormElement) {
	let frame = 0;
	const show = () => {
		cancelAnimationFrame(frame);
		frame = requestAnimationFrame(() => {
			const field = document.activeElement;
			if (!(field instanceof HTMLInputElement) || !form.contains(field)) return;
			form.querySelector('[type="submit"]')?.scrollIntoView({ block: 'nearest' });
			field.scrollIntoView({ block: 'nearest' });
		});
	};
	window.visualViewport?.addEventListener('resize', show);
	form.addEventListener('focusin', show);
	return {
		destroy() {
			cancelAnimationFrame(frame);
			window.visualViewport?.removeEventListener('resize', show);
			form.removeEventListener('focusin', show);
		}
	};
}
