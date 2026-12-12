import { describe, expect, it, vi } from 'vitest';
import { BACKUP_MAX_BYTES } from '#lib/backup.ts';
import { importLibrary } from '#lib/backup-io.ts';

describe('import file boundary', () => {
	it('rejects an oversized file before loading it into memory or opening the library', async () => {
		const read = vi.fn(() => Promise.resolve('{}'));
		const file = { size: BACKUP_MAX_BYTES + 1, text: read } as unknown as File;
		expect(await importLibrary(file)).toEqual({ ok: false, error: 'too_big' });
		expect(read).not.toHaveBeenCalled();
	});
});
