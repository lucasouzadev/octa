import { expect, test, type Page } from '@playwright/test';
import { fillField, mockNetwork, paste, patchVideo, type NetworkOptions } from './e2e-helpers';

/** Delete screens adapt to the device: the picture never covers the words or the buttons. */

const SIZES = [
	{ width: 320, height: 568 },
	{ width: 390, height: 844 },
	{ width: 844, height: 390 },
	{ width: 834, height: 1194 },
	{ width: 1440, height: 900 }
];

async function seed(page: Page, health?: NetworkOptions['health']) {
	await mockNetwork(page, { health });
	// A stand-in cover, so screenshots show a real picture and not a broken image.
	await page.route('https://i.ytimg.com/**', (route) =>
		route.fulfill({
			contentType: 'image/svg+xml',
			body: '<svg xmlns="http://www.w3.org/2000/svg" width="480" height="270"><rect width="480" height="270" fill="#335"/></svg>'
		})
	);
	await paste(page, 'https://youtu.be/dQw4w9WgXcQ');
	await expect(page).toHaveURL(/\/v\//);
}

async function deleteFromTodos(page: Page) {
	await page.goto('/c/todos');
	await page.getByRole('button', { name: 'Editar', exact: true }).click();
	await page.getByRole('button', { name: /^Apagar “/ }).click();
}

async function createCollection(page: Page) {
	await page.goto('/c/new');
	await fillField(page.getByLabel('Nome da coleção'), 'Música para ouvir de noite');
	await page.getByRole('button', { name: 'Criar coleção' }).click();
	await expect(page).toHaveURL(/\/c\/[0-9a-f-]{36}$/);
}

const SCREENS: Record<string, (page: Page) => Promise<void>> = {
	video: async (page) => {
		await seed(page);
		await deleteFromTodos(page);
	},
	'video without cover': async (page) => {
		await seed(page);
		await patchVideo(page, { thumbnail: '' });
		await deleteFromTodos(page);
	},
	'dead video': async (page) => {
		await seed(page, () => 'dead');
		const url = page.url();
		await patchVideo(page, { health: 'dead', deadStreak: 2, checkedAt: new Date().toISOString() });
		await page.goto(url);
	},
	'empty collection': async (page) => {
		await seed(page);
		await createCollection(page);
		await page.getByRole('button', { name: 'Editar', exact: true }).click();
		await page.getByRole('button', { name: 'Excluir', exact: true }).click();
	},
	'collection with a video': async (page) => {
		await seed(page);
		await createCollection(page);
		const url = page.url();
		await page.goto('/c/todos');
		await page.getByRole('button', { name: 'Editar', exact: true }).click();
		await page.getByRole('button', { name: /^Mover “/ }).click();
		await page.getByRole('dialog').getByRole('button', { name: /Música/ }).click();
		await expect(page.getByRole('dialog')).toBeHidden();
		await page.goto(url);
		await page.getByRole('button', { name: 'Editar', exact: true }).click();
		await page.getByRole('button', { name: 'Excluir', exact: true }).click();
	}
};

/** Bounding box of everything painted inside each part, rotations and scales included. */
const measure = (page: Page) =>
	page.evaluate(() => {
		const root = document.querySelector('.danger')!;
		const union = (nodes: Element[]) => {
			const r = nodes.map((n) => n.getBoundingClientRect()).filter((b) => b.width && b.height);
			return {
				left: Math.min(...r.map((b) => b.left)),
				top: Math.min(...r.map((b) => b.top)),
				right: Math.max(...r.map((b) => b.right)),
				bottom: Math.max(...r.map((b) => b.bottom))
			};
		};
		const picture = root.querySelector('.thumb, .visual')!;
		const painted = picture.querySelectorAll('img, .tile, canvas, [data-part]');
		return {
			picture: union(painted.length ? [...painted] : [picture]),
			copy: union([...root.querySelectorAll('.copy > *')]),
			buttons: [...root.querySelectorAll('.actions button')].map((b) => union([b]))
		};
	});

type Box = Awaited<ReturnType<typeof measure>>['copy'];
const overlaps = (a: Box, b: Box) =>
	a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1;

test.beforeEach(async ({}, info) => {
	// The sizes are set here, so one project is enough.
	test.skip(info.project.name !== 'phone', 'sizes are explicit');
});

for (const [name, open] of Object.entries(SCREENS)) {
	test(`delete screen (${name}) has no overlap at any size`, async ({ page }) => {
		await page.emulateMedia({ reducedMotion: 'reduce' });
		await open(page);
		const screen = page.getByRole('alertdialog');
		await expect(screen).toBeVisible();

		for (const size of SIZES) {
			await page.setViewportSize(size);
			// Two frames, so the new size is laid out before measuring.
			await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
			const at = `${size.width}x${size.height}`;
			const { picture, copy, buttons } = await measure(page);
			const actions = {
				left: Math.min(...buttons.map((b) => b.left)),
				top: Math.min(...buttons.map((b) => b.top)),
				right: Math.max(...buttons.map((b) => b.right)),
				bottom: Math.max(...buttons.map((b) => b.bottom))
			};
			expect.soft(overlaps(picture, copy), `${at}: picture over text`).toBe(false);
			expect.soft(overlaps(picture, actions), `${at}: picture over buttons`).toBe(false);
			expect.soft(overlaps(copy, actions), `${at}: text over buttons`).toBe(false);
			for (const [part, box] of Object.entries({ picture, copy, actions })) {
				expect.soft(box.left, `${at}: ${part} left`).toBeGreaterThanOrEqual(0);
				expect.soft(box.top, `${at}: ${part} top`).toBeGreaterThanOrEqual(0);
				expect.soft(box.right, `${at}: ${part} right`).toBeLessThanOrEqual(size.width);
				expect.soft(box.bottom, `${at}: ${part} bottom`).toBeLessThanOrEqual(size.height);
			}

			const landscapePhone = size.width > size.height && size.height < 600;
			const large = size.width >= 600 && size.height >= 600;
			if (landscapePhone) expect.soft(picture.right, `${at}: side by side`).toBeLessThanOrEqual(copy.left);
			else expect.soft(picture.bottom, `${at}: picture above text`).toBeLessThanOrEqual(copy.top);
			if (large) {
				expect.soft(Math.abs(buttons[0].top - buttons[1].top), `${at}: buttons in a row`).toBeLessThan(2);
				const middle = (picture.top + actions.bottom) / 2;
				expect.soft(Math.abs(middle - size.height / 2), `${at}: group centered`).toBeLessThan(size.height * 0.12);
			}
		}
	});
}

test('the trash can and the card falling into it are filled shapes', async ({ page }) => {
	await SCREENS['empty collection'](page);
	const trash = page.locator('.danger [data-kind="trash"]');
	for (const part of ['bin', 'card']) {
		const fill = await trash.locator(`[data-part="${part}"]`).first().getAttribute('fill');
		expect(fill, part).toBeTruthy();
		expect(fill, part).not.toBe('none');
	}
});

test('the empty search has a filled drawing, centered', async ({ page }) => {
	await seed(page);
	await page.goto('/');
	await page.getByRole('button', { name: /Buscar/ }).click();
	await page.getByRole('searchbox').fill('zzzz');
	const art = page.locator('.empty [data-kind="search"]');
	await expect(art.locator('[data-part="card"]')).toHaveCount(2);
	const box = (await art.boundingBox())!;
	expect(Math.abs(box.x + box.width / 2 - page.viewportSize()!.width / 2)).toBeLessThan(2);
});
