import { expect, test, type Locator, type Page } from '@playwright/test';
import { mockNetwork, paste } from './e2e-helpers';

// The keyboard is simulated by shrinking the window: phone upright, small phone and landscape.
const HEIGHTS = [
	{ width: 320, height: 315 },
	{ width: 390, height: 508 },
	{ width: 844, height: 190 }
];

async function openEdit(page: Page) {
	await mockNetwork(page, {});
	await paste(page, 'https://youtu.be/dQw4w9WgXcQ');
	await expect(page).toHaveURL(/\/v\//);
	await page.getByRole('button', { name: 'Mais ações' }).click();
	await page.getByRole('button', { name: 'Editar título ou link' }).click();
}

async function inside(target: Locator, height: number) {
	await expect
		.poll(async () => {
			const box = await target.boundingBox();
			return !!box && box.y >= -0.5 && box.y + box.height <= height + 0.5;
		})
		.toBe(true);
}

const SCREENS = [
	{
		name: 'paste link',
		open: (page: Page) => page.goto('/add'),
		field: 'Link do vídeo',
		button: /Gerar player/
	},
	{
		name: 'new collection',
		open: (page: Page) => page.goto('/c/new'),
		field: 'Nome da coleção',
		button: /Criar coleção/
	},
	{ name: 'edit video', open: openEdit, field: 'Link', button: /^Salvar$/ }
];

test.beforeEach(async ({}, info) => {
	// The sizes are set here, so one project is enough.
	test.skip(info.project.name !== 'phone', 'sizes are explicit');
});

for (const screen of SCREENS) {
	test(`${screen.name}: field and main button stay visible with the keyboard`, async ({ page }) => {
		for (const size of HEIGHTS) {
			await page.setViewportSize({ width: size.width, height: 844 });
			await screen.open(page);
			const field = page.getByLabel(screen.field, { exact: true });
			await field.click();
			await page.setViewportSize(size);
			await expect(field).toBeFocused();
			await inside(field, size.height);
			await inside(page.getByRole('button', { name: screen.button }), size.height);
		}
	});
}

test('paste link at 320px: "Colar" is a full touch target and the example is not cut', async ({
	page
}) => {
	await page.setViewportSize({ width: 320, height: 568 });
	await page.goto('/add');
	const paste = await page.getByRole('button', { name: 'Colar' }).boundingBox();
	expect(paste!.height).toBeGreaterThanOrEqual(44);
	const room = await page.getByLabel('Link do vídeo').evaluate((input: HTMLInputElement) => {
		const style = getComputedStyle(input);
		const context = document.createElement('canvas').getContext('2d')!;
		context.font = `${style.fontSize} ${style.fontFamily}`;
		return input.clientWidth - context.measureText(input.placeholder).width;
	});
	expect(room).toBeGreaterThanOrEqual(0);
});

test('edit video: the sheet sits above a keyboard that covers the page', async ({ page }) => {
	await openEdit(page);
	await page.getByLabel('Link', { exact: true }).click();
	// iOS keeps the page size and only shrinks the visible area.
	await page.evaluate(() => {
		Object.defineProperty(window.visualViewport!, 'height', { get: () => 500 });
		window.visualViewport!.dispatchEvent(new Event('resize'));
	});
	await inside(page.getByLabel('Link', { exact: true }), 500);
	await inside(page.getByRole('button', { name: /^Salvar$/ }), 500);
});
