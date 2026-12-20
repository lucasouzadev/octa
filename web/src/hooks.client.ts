import { handleErrorWithSentry } from '@sentry/sveltekit';
import { initSentry } from '#lib/observability/sentry.ts';

initSentry();

export const handleError = handleErrorWithSentry();
