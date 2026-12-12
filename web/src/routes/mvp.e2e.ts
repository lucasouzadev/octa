import { expect, test } from '@playwright/test';
import { mockNetwork } from './e2e-helpers';

test('the example is isolated from the personal library', async ({ page }, testInfo) => {
	await mockNetwork(page);
	await page.goto('/demo');
	await expect(page.getByRole('heading', { name: 'Seu link vira cinema.' })).toBeVisible();
	await expect(page.locator('video')).toHaveAttribute('controls', '');
	await expect(page.locator('video')).toHaveAttribute('src', /\/flower\.mp4$/);
	expect((await page.locator('video').boundingBox())!.height).toBeGreaterThan(100);
	await page.screenshot({ path: `test-results/mvp/demo-${testInfo.project.name}.png`, fullPage: true });
	expect(await page.evaluate(async () => (await indexedDB.databases()).some((db) => db.name === 'octa'))).toBe(false);
	await page.getByRole('link', { name: 'Minha biblioteca' }).click();
	await expect(page.getByRole('heading', { name: 'Nada aqui ainda.' })).toBeVisible();
});

test('a temporary storage failure can be retried without discarding data', async ({ page }) => {
	await page.addInitScript(() => {
		const open = indexedDB.open.bind(indexedDB);
		let denyOnce = true;
		indexedDB.open = (...args: Parameters<IDBFactory['open']>) => {
			if (denyOnce) { denyOnce = false; throw new DOMException('Storage temporarily unavailable', 'SecurityError'); }
			return open(...args);
		};
	});
	await mockNetwork(page);
	await page.goto('/');
	await expect(page.getByRole('alert')).toContainText('Sua biblioteca não abriu.');
	await page.getByRole('button', { name: 'Tentar de novo' }).click();
	await expect(page.getByRole('heading', { name: 'Nada aqui ainda.' })).toBeVisible();
	await expect(page.getByRole('alert')).toHaveCount(0);
});

test('installation, local data limits and backup are explained in the app', async ({ page }) => {
	await page.goto('/help');
	await expect(page.getByRole('heading', { name: 'Guarde uma cópia.' })).toBeVisible();
	await expect(page.getByText('Não há conta nem cópia automática na nuvem.', { exact: false })).toBeVisible();
	await expect(page.getByText('Os vídeos continuam nas plataformas de origem', { exact: false })).toBeVisible();
});
