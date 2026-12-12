import 'fake-indexeddb/auto';
import { describe, expect, it, vi } from 'vitest';
import { Library } from './library';
import { library } from './index';

describe('opening the personal library', () => {
	it('shares an in-flight open but permits recovery after a temporary failure', async () => {
		const error = new DOMException('Storage temporarily unavailable', 'SecurityError');
		const open = vi.spyOn(Library, 'open').mockRejectedValueOnce(error);
		const first = library();
		expect(library()).toBe(first);
		await expect(first).rejects.toBe(error);
		const recovered = await library();
		expect(await recovered.list()).toEqual([]);
		expect(open).toHaveBeenCalledTimes(2);
		recovered.close();
		open.mockRestore();
	});
});
