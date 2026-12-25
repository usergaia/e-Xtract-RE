import { expect, it } from 'vitest';
import { DEVICE_IDS } from '#lib/data/devices.ts';
import { MODELS } from '#lib/data/models.ts';
import reference from '../../../tests/fixtures/python-reference.json' with { type: 'json' };

// Models only answer with a number. A name in the wrong place gives wrong parts, and nothing else notices.
it.each(DEVICE_IDS)('names the parts of a %s in the order of its model', (device) => {
	const original = Object.values(reference).find((model) => model.device === device);
	expect(MODELS[device].labels).toEqual(original?.names);
});
