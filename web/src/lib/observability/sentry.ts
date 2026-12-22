// Sentry for the PWA: errors, tracing and logs. No replay, no PII, no console capture.
import * as Sentry from '@sentry/sveltekit';
import { APP_ENV, RELEASE, SENTRY_DSN, TRACES_SAMPLE_RATE } from './config.ts';
import { NO_DATA_COLLECTION, keepBreadcrumb, scrubBreadcrumb, scrubLog, scrubSentryEvent, scrubSpan } from './privacy.ts';

export function initSentry(): void {
	if (!SENTRY_DSN) return;
	Sentry.init({
		dsn: SENTRY_DSN,
		environment: APP_ENV,
		release: RELEASE,
		dataCollection: { ...NO_DATA_COLLECTION, httpBodies: [] },
		tracesSampleRate: TRACES_SAMPLE_RATE,
		// Only our own API gets trace headers; never a video host.
		tracePropagationTargets: [/^\/api\//],
		maxBreadcrumbs: 30,
		beforeBreadcrumb: (b) => (keepBreadcrumb(b) ? scrubBreadcrumb(b) : null),
		beforeSend: (event) => scrubSentryEvent(event),
		beforeSendSpan: (span) => scrubSpan(span),
		beforeSendLog: (log) => scrubLog(log)
	});
}

/** Structured logs with fixed messages (never interpolated text). */
export const log = {
	info: (message: string, attributes?: Record<string, string | number | boolean>) =>
		SENTRY_DSN && Sentry.logger.info(message, attributes),
	warn: (message: string, attributes?: Record<string, string | number | boolean>) =>
		SENTRY_DSN && Sentry.logger.warn(message, attributes),
	error: (message: string, attributes?: Record<string, string | number | boolean>) =>
		SENTRY_DSN && Sentry.logger.error(message, attributes)
};
