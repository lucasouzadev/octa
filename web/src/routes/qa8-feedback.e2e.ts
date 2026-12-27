import { expect, test, type Page } from '@playwright/test';
import { fillField, mockNetwork, paste } from './e2e-helpers';

test.beforeEach(async ({ page }) => {
	await mockNetwork(page);
});

async function newCollection(page: Page, name: string) {
	await page.goto('/c/new');
	await fillField(page.getByLabel('Nome da coleção'), name);
	await page.getByRole('button', { name: 'Criar coleção' }).click();
	await expect(page).not.toHaveURL(/c\/new/);
}

test('home with a collection and no video keeps the actions in one row', async ({ page }) => {
	await newCollection(page, 'Teste');
	for (const width of [320, page.viewportSize()!.width]) {
		await page.setViewportSize({ width, height: 844 });
		await page.goto('/');
		const a = (await page.getByRole('link', { name: 'Colar um link' }).boundingBox())!;
		const b = (await page.getByRole('link', { name: 'Nova coleção' }).boundingBox())!;
		expect(Math.abs(a.y - b.y)).toBeLessThan(2);
		expect(Math.abs((a.x + b.x + b.width) / 2 - width / 2)).toBeLessThan(2);
		expect(b.x + b.width).toBeLessThanOrEqual(width);
	}
});

test('an empty Todos or Favoritos has no Editar', async ({ page }) => {
	for (const id of ['todos', 'favoritos']) {
		await page.goto(`/c/${id}`);
		await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
		await page.waitForTimeout(500);
		await expect(page.getByRole('button', { name: 'Editar' })).toHaveCount(0);
	}
});

test('the header button is Dados until there are two screens to order', async ({ page }) => {
	await page.goto('/');
	await page.getByRole('button', { name: 'Dados' }).click();
	const dialog = page.getByRole('dialog', { name: 'Dados' });
	await expect(dialog.getByRole('button', { name: /Exportar/ })).toBeVisible();
	await expect(dialog.getByRole('tab')).toHaveCount(0);
	await page.keyboard.press('Escape');

	await newCollection(page, 'Um');
	await page.goto('/');
	await expect(page.getByRole('button', { name: 'Dados' })).toBeVisible();
	await expect(page.getByRole('button', { name: 'Organizar' })).toHaveCount(0);

	await newCollection(page, 'Dois');
	await page.goto('/');
	await expect(page.getByRole('button', { name: 'Organizar' })).toBeVisible();
});

async function deletedBanner(page: Page) {
	await newCollection(page, 'Fora');
	await page.getByRole('button', { name: 'Editar' }).click();
	await page.getByRole('button', { name: /Apagar|Excluir/ }).first().click();
	await page.getByRole('alertdialog').getByRole('button', { name: 'Excluir coleção' }).click();
	const banner = page.locator('.banner');
	await expect(banner).toHaveClass(/shown/);
	return banner;
}

test('the banner closes with the X', async ({ page }) => {
	const banner = await deletedBanner(page);
	const close = banner.getByRole('button', { name: 'Fechar aviso' });
	const box = (await close.boundingBox())!;
	expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(43.9);
	await close.click();
	await expect(banner).not.toHaveClass(/shown/, { timeout: 1000 });
});

test('the banner closes with a swipe up', async ({ page }) => {
	const banner = await deletedBanner(page);
	await page.waitForTimeout(400);
	const box = (await banner.getByRole('status').boundingBox())!;
	await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
	await page.mouse.down();
	await page.mouse.move(box.x + box.width / 2, box.y - 60, { steps: 5 });
	await page.mouse.up();
	await expect(banner).not.toHaveClass(/shown/, { timeout: 1000 });
});
