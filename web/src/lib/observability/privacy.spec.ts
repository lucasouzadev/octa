import { describe, expect, it } from 'vitest';
import {
	appEnvFrom,
	keepBreadcrumb,
	normalizePath,
	redactText,
	scrubLog,
	scrubPosthogEvent,
	scrubSentryEvent,
	scrubSpan
} from './privacy.ts';
import { providerOf } from './events.ts';
import { shouldFireTest } from './test-trigger.ts';

describe('normalizePath', () => {
	it('keeps the screen and drops origin, query, hash and ids', () => {
		expect(normalizePath('https://octa.ponto.club/v/k3J9_aQ2x?c=all#t=10')).toBe('/v/:id');
		expect(normalizePath('/c/0a1b2c3d-1111-2222-3333-444455556666')).toBe('/c/:id');
		expect(normalizePath('/help')).toBe('/help');
		expect(normalizePath('/c/new')).toBe('/c/new');
		expect(normalizePath('/v/[id]')).toBe('/v/[id]');
		expect(normalizePath('')).toBe('/');
	});
});

describe('redactText', () => {
	it('removes pasted links, e-mails and tokens', () => {
		const out = redactText('cannot parse https://youtu.be/abc?si=x for a@b.com token Zx8kL0pQ7rT2vW9yA1bC3dE5');
		expect(out).not.toContain('youtu.be');
		expect(out).not.toContain('a@b.com');
		expect(out).toContain('<url>');
		expect(out).toContain('<email>');
		expect(out).toContain('<token>');
		expect(redactText('bad link www.tiktok.com/@someone/video/1')).not.toContain('tiktok.com/@someone');
	});
});

describe('scrubSentryEvent', () => {
	it('drops user, request, extra and console breadcrumbs, and redacts messages', () => {
		const event = scrubSentryEvent({
			user: { id: 'x', ip_address: '1.2.3.4' },
			request: { url: 'https://octa.ponto.club/v/abc123?x=1', headers: { a: 'b' } },
			extra: { title: 'My video' },
			transaction: '/v/abc123',
			exception: { values: [{ type: 'LinkError', value: 'bad https://youtu.be/zzz', stacktrace: { frames: [{ filename: 'https://x/app.js?v=1', vars: { url: 'secret' } }] } }] },
			breadcrumbs: [
				{ category: 'console', message: 'pasted https://youtu.be/zzz' },
				{ category: 'ui.input', message: 'typed' },
				{ category: 'navigation', data: { from: '/v/abc123?c=1', to: '/c/new' } }
			],
			contexts: { browser: { name: 'Safari' }, state: { link: 'https://youtu.be/zzz' } }
		});
		const json = JSON.stringify(event);
		expect(json).not.toContain('youtu.be');
		expect(json).not.toContain('1.2.3.4');
		expect(json).not.toContain('My video');
		expect(json).not.toContain('secret');
		expect(event).not.toHaveProperty('user');
		expect(event).not.toHaveProperty('request');
		expect((event as { transaction: string }).transaction).toBe('/v/:id');
		expect((event as { breadcrumbs: unknown[] }).breadcrumbs).toEqual([{ category: 'navigation', data: { from: '/v/:id', to: '/c/new' } }]);
		expect((event as { contexts: object }).contexts).toEqual({ browser: { name: 'Safari' } });
	});

	it('keeps only navigation and network breadcrumbs', () => {
		expect(keepBreadcrumb({ category: 'console' })).toBe(false);
		expect(keepBreadcrumb({ category: 'ui.click' })).toBe(false);
		expect(keepBreadcrumb({ category: 'fetch' })).toBe(true);
	});
});

describe('scrubSpan / scrubLog', () => {
	it('turns URLs in span names and attributes into screen paths', () => {
		const span = scrubSpan({
			name: 'GET https://api.octa/v1/resolve?url=https%3A%2F%2Fyoutu.be%2Fzz',
			attributes: { 'url.full': 'https://api.octa/v1/resolve?url=zz', 'url.query': 'url=zz', 'user.ip': '1.2.3.4', 'http.response.status_code': 200 }
		});
		expect(span.name).toBe('GET /v1/resolve');
		expect(span.attributes).toEqual({ 'url.full': '/v1/resolve', 'http.response.status_code': 200 });
	});

	it('redacts log messages and attributes', () => {
		const log = scrubLog({ message: 'resolve failed for https://youtu.be/zz', attributes: { url: 'https://youtu.be/zz?si=1' } });
		expect(JSON.stringify(log)).not.toContain('youtu.be');
	});
});

describe('scrubPosthogEvent', () => {
	it('keeps screen paths and drops IP, text, elements and campaign data', () => {
		const event = scrubPosthogEvent({
			event: '$pageview',
			properties: {
				$current_url: 'https://octa.ponto.club/v/abc123?c=1',
				$referrer: 'https://www.google.com/search?q=octa',
				$ip: '1.2.3.4',
				$el_text: 'My video',
				utm_source: 'x',
				$browser: 'Safari',
				provider: 'youtube'
			},
			$set: { email: 'a@b.com' }
		});
		expect(event?.properties).toEqual({ $current_url: '/v/:id', $referrer: '/search', $browser: 'Safari', provider: 'youtube' });
		expect(event).not.toHaveProperty('$set');
		expect(scrubPosthogEvent(null)).toBeNull();
	});
});

describe('environment, providers and the test trigger', () => {
	it('maps Vercel environments', () => {
		expect(appEnvFrom('production')).toBe('production');
		expect(appEnvFrom('preview')).toBe('preview');
		expect(appEnvFrom(undefined)).toBe('preview');
	});

	it('names providers without the link', () => {
		expect(providerOf('youtube', 'short')).toBe('shorts');
		expect(providerOf('youtube', 'video')).toBe('youtube');
		expect(providerOf('instagram', 'reel')).toBe('reels');
		expect(providerOf('direct', 'hls')).toBe('direct');
	});

	it('fires the test only outside production', () => {
		expect(shouldFireTest('?obs-test=1', 'preview')).toBe(true);
		expect(shouldFireTest('?obs-test=1', 'production')).toBe(false);
		expect(shouldFireTest('?x=1', 'preview')).toBe(false);
	});
});
