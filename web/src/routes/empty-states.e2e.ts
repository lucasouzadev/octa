import { expect, test, type Locator, type Page } from '@playwright/test';
import { mockNetwork } from './e2e-helpers';

/** Empty screens: centered, actions side by side, one drawing, and no Organize tab with nothing to order. */

async function expectCentered(page: Page, items: Locator[]) {
	const middle = page.viewportSize()!.width / 2;
	for (const item of items) {
		const box = (await item.boundingBox())!;
		expect(Math.abs(box.x + box.width / 2 - middle), String(item)).toBeLessThan(2);
	}
}

async function expectSideBySide(page: Page, actions: Locator) {
	const [first, second] = [
		(await actions.nth(0).boundingBox())!,
		(await actions.nth(1).boundingBox())!
	];
	expect(Math.abs(first.y - second.y), 'same row').toBeLessThan(2);
	expect(first.x + first.width).toBeLessThanOrEqual(second.x);
	expect(first.x, 'left margin').toBeGreaterThanOrEqual(16);
	expect(second.x + second.width, 'right margin').toBeLessThanOrEqual(page.viewportSize()!.width - 16);
	const overflow = await page.evaluate(
		() => document.documentElement.scrollWidth - document.documentElement.clientWidth
	);
	expect(overflow, 'no horizontal scroll').toBe(0);
}

test.beforeEach(async ({ page }) => {
	await mockNetwork(page);
});

for (const width of [320, 390]) {
	test(`empty library at ${width}px is centered with its actions on one row`, async ({ page }) => {
		await page.setViewportSize({ width, height: 844 });
		await page.goto('/');
		const empty = page.locator('.empty');
		await expect(empty.locator('[data-kind="library"] [data-part="card"]')).toHaveCount(3);
		await expectCentered(page, [
			empty.getByRole('heading'),
			empty.locator('[data-kind="library"]'),
			empty.locator('.actions'),
			empty.getByRole('link', { name: /exemplo/ })
		]);
		await expectSideBySide(page, empty.locator('.actions > *'));
	});

	test(`empty collection at ${width}px is centered with a single card`, async ({ page }) => {
		await page.setViewportSize({ width, height: 844 });
		await page.goto('/c/todos');
		const state = page.locator('.state');
		await expect(state.locator('[data-kind="collection"] [data-part="card"]')).toHaveCount(1);
		await expectCentered(page, [
			state.getByRole('heading'),
			state.locator('[data-kind="collection"]'),
			state.locator('.actions')
		]);
		await expectSideBySide(page, state.locator('.actions > *'));
	});
}

test('Organize on an empty library offers only the data actions', async ({ page }) => {
	await page.goto('/');
	await page.getByRole('button', { name: 'Organizar', exact: true }).click();
	const sheet = page.getByRole('dialog');
	await expect(sheet.getByRole('button', { name: /Importar/ })).toBeVisible();
	await expect(sheet.getByRole('tab')).toHaveCount(0);
	await expect(sheet.getByText(/duas telas/)).toHaveCount(0);
});
