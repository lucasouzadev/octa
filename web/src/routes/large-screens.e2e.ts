import { expect, test, type Locator, type Page } from '@playwright/test';
import { mockNetwork, paste } from './e2e-helpers';

// Tablet and desktop: More and Move are menus beside their button, Organize and Edit video
// are centered panels. Phones, landscape included, keep the bottom sheet.

async function video(page: Page) {
	await mockNetwork(page, {});
	await paste(page, 'https://youtu.be/dQw4w9WgXcQ');
	await expect(page).toHaveURL(/\/v\//);
}

const box = async (target: Locator) => (await target.boundingBox())!;
const sheet = (page: Page, name: string) => page.getByRole('dialog', { name }).locator('.panel');

/** The open animation is over: the panel stopped moving. */
async function settled(target: Locator) {
	let last = '';
	await expect
		.poll(async () => {
			const now = JSON.stringify(await target.boundingBox());
			const same = now === last;
			last = now;
			return same;
		}, { intervals: [120] })
		.toBe(true);
}

async function beside(page: Page, trigger: string, title: string) {
	const button = page.getByRole('button', { name: trigger, exact: true });
	const anchor = await box(button);
	await button.click();
	const panel = sheet(page, title);
	await settled(panel);
	const menu = await box(panel);
	const view = page.viewportSize()!;
	expect(menu.width).toBeLessThanOrEqual(360);
	expect(menu.x).toBeGreaterThanOrEqual(0);
	expect(menu.y).toBeGreaterThanOrEqual(0);
	expect(menu.x + menu.width).toBeLessThanOrEqual(view.width);
	expect(menu.y + menu.height).toBeLessThanOrEqual(view.height);
	// Touching the button: a small gap above or below, and sharing some of its width.
	const gap = Math.max(menu.y - (anchor.y + anchor.height), anchor.y - (menu.y + menu.height));
	expect(gap).toBeGreaterThanOrEqual(0);
	expect(gap).toBeLessThanOrEqual(16);
	expect(menu.x).toBeLessThan(anchor.x + anchor.width);
	expect(menu.x + menu.width).toBeGreaterThan(anchor.x);
}

async function centered(page: Page, title: string) {
	const panel = sheet(page, title);
	await settled(panel);
	const shown = await box(panel);
	const view = page.viewportSize()!;
	expect(Math.abs(shown.x + shown.width / 2 - view.width / 2)).toBeLessThanOrEqual(2);
	expect(Math.abs(shown.y + shown.height / 2 - view.height / 2)).toBeLessThanOrEqual(2);
	await expect(page.getByRole('dialog', { name: title }).locator('.handle')).toBeHidden();
}

test.describe('large screens', () => {
	test.beforeEach(async ({}, info) => {
		test.skip(info.project.name === 'phone', 'phones keep the sheet');
	});

	test('More opens beside its button; Esc closes and focus returns', async ({ page }) => {
		await video(page);
		await beside(page, 'Mais ações', 'Mais');
		await page.keyboard.press('Escape');
		await expect(page.getByRole('dialog', { name: 'Mais' })).toBeHidden();
		await expect(page.getByRole('button', { name: 'Mais ações' })).toBeFocused();
	});

	test('Move opens beside its button; a click outside closes', async ({ page }) => {
		await video(page);
		await beside(page, 'Mover', 'Mover para');
		await page.mouse.click(5, 5);
		await expect(page.getByRole('dialog', { name: 'Mover para' })).toBeHidden();
		await expect(page.getByRole('button', { name: 'Mover', exact: true })).toBeFocused();
	});

	test('Move shows the video preview inside the menu, above the options', async ({ page }) => {
		await video(page);
		await page.getByRole('button', { name: 'Mover', exact: true }).click();
		const panel = sheet(page, 'Mover para');
		await settled(panel);
		const cover = panel.locator('.covers');
		await expect(cover).toBeVisible();
		const c = await box(cover);
		const p = await box(panel);
		const title = await box(panel.getByRole('heading'));
		expect(c.x).toBeGreaterThanOrEqual(p.x);
		expect(c.x + c.width).toBeLessThanOrEqual(p.x + p.width);
		expect(c.y).toBeGreaterThanOrEqual(p.y);
		expect(c.y + c.height).toBeLessThanOrEqual(title.y);
		expect(p.y + p.height).toBeLessThanOrEqual(page.viewportSize()!.height);
	});

	test('Organize is a centered panel; Esc closes and focus returns', async ({ page }) => {
		await page.goto('/');
		await page.getByRole('button', { name: 'Organizar' }).click();
		await centered(page, 'Organizar');
		await page.keyboard.press('Escape');
		await expect(page.getByRole('dialog', { name: 'Organizar' })).toBeHidden();
		await expect(page.getByRole('button', { name: 'Organizar' })).toBeFocused();
	});

	test('Edit video is a centered panel; focus returns to More', async ({ page }) => {
		await video(page);
		await page.getByRole('button', { name: 'Mais ações' }).click();
		await page.getByRole('button', { name: 'Editar título ou link' }).click();
		await centered(page, 'Editar vídeo');
		await page.mouse.click(5, 5);
		await expect(page.getByRole('dialog', { name: 'Editar vídeo' })).toBeHidden();
		await expect(page.getByRole('button', { name: 'Mais ações' })).toBeFocused();
	});
});

test('phone in landscape keeps the bottom sheet', async ({ page }, info) => {
	test.skip(info.project.name !== 'phone', 'size is explicit');
	await page.setViewportSize({ width: 844, height: 390 });
	await video(page);
	await page.getByRole('button', { name: 'Mais ações' }).click();
	const panel = sheet(page, 'Mais');
	await settled(panel);
	const shown = await box(panel);
	expect(Math.abs(shown.y + shown.height - 390)).toBeLessThanOrEqual(1);
});
