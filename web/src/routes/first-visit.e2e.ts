import { expect, test, type Page } from '@playwright/test';
import { fakeYouTube, fillField, mockNetwork } from './e2e-helpers';

// First visit: empty library, a person who only uses what is on screen.
const LINK = 'https://youtu.be/dQw4w9WgXcQ';
const TITLE = 'Sessão ao vivo no terraço';

test.beforeEach(async ({ page }) => {
	await mockNetwork(page);
	await fakeYouTube(page);
});

async function addFirstVideo(page: Page) {
	await page.getByRole('link', { name: 'Colar um link' }).click();
	await fillField(page.getByLabel('Link do vídeo'), LINK);
	await page.getByRole('button', { name: 'Gerar player' }).click();
	await expect(page).toHaveURL(/\/v\/[0-9a-f-]{36}/);
}

test('a new person pastes a link, watches it and finds it again', async ({ page }) => {
	await page.goto('/');
	await expect(page.getByRole('heading', { name: 'Nada aqui ainda.' })).toBeVisible();
	await expect(page.getByRole('link', { name: 'Colar um link' })).toBeVisible();

	await addFirstVideo(page);
	await expect(page.getByRole('heading', { name: TITLE })).toBeVisible();
	await expect(page.locator('iframe')).toBeVisible();

	await page.getByRole('link', { name: 'Fechar' }).click();
	await page.locator('a[data-collection="todos"]').click();
	await page.getByRole('link', { name: new RegExp(TITLE) }).click();
	await expect(page.getByRole('heading', { name: TITLE })).toBeVisible();
});

test('a wrong link says what is wrong and leaves a way out', async ({ page }) => {
	await page.goto('/');
	await page.getByRole('link', { name: 'Colar um link' }).click();
	await fillField(page.getByLabel('Link do vídeo'), 'isto não é um link');
	await page.getByRole('button', { name: 'Gerar player' }).click();
	await expect(page.getByRole('alert')).toContainText('não parece um link');

	await page.getByRole('link', { name: 'Voltar para a biblioteca' }).click();
	await expect(page.getByRole('heading', { name: 'Nada aqui ainda.' })).toBeVisible();
});

// AGENTS.md: at most 3 visible actions per screen. Counted: every visible button
// and pill/CTA link. Not counted: close, back and help links (navigation).
async function expectFewActions(page: Page, screen: string, allowed: string[] = []) {
	const names = await page
		.locator('button:visible, a.pill:visible, a.cta:visible')
		.evaluateAll((els) =>
			els.map((el) => (el.getAttribute('aria-label') ?? el.textContent ?? '').trim())
		);
	const extra = names.filter((name) => !allowed.includes(name));
	const limit = allowed.length ? 1 : 3; // the exception plus the overflow menu
	expect.soft(extra.length, `${screen}: ${names.join(' | ')}`).toBeLessThanOrEqual(limit);
}

test('no first-visit screen offers more than 3 actions', async ({ page }) => {
	await page.goto('/');
	await expect(page.getByRole('heading', { name: 'Nada aqui ainda.' })).toBeVisible();
	await expectFewActions(page, 'biblioteca vazia');

	await page.getByRole('link', { name: 'Colar um link' }).click();
	await expect(page.getByLabel('Link do vídeo')).toBeVisible();
	await expectFewActions(page, 'colar link');

	await page.goto('/');
	await addFirstVideo(page);
	await expect(page.getByRole('heading', { name: TITLE })).toBeVisible();
	// DESIGN.md: recorded exception, the viewer has four (owner order, QA round 1).
	await expectFewActions(page, 'player', ['Compartilhar', 'Mover', 'Curtir', 'Próximo vídeo']);
});
