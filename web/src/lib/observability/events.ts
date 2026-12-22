// The closed list of product events (docs/analytics.md). Properties are enums, numbers or booleans:
// never a URL, title, collection name or anything the person typed.
import type { Source, Kind } from '#lib/providers/parse.ts';

export type Provider = 'youtube' | 'shorts' | 'reels' | 'tiktok' | 'direct';

export interface EventProps {
	app_opened: { standalone: boolean };
	video_saved: { provider: Provider };
	video_played: { provider: Provider };
	collection_created: Record<string, never>;
	observability_test: Record<string, never>;
}

export type EventName = keyof EventProps;

export function providerOf(source: Source, kind: Kind): Provider {
	if (source === 'youtube') return kind === 'short' ? 'shorts' : 'youtube';
	if (source === 'instagram') return 'reels';
	if (source === 'tiktok') return 'tiktok';
	return 'direct';
}
