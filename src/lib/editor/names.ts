import type { DeviceId, PartLabel } from '#lib/contracts/part.ts';
import { DEVICES } from '#lib/data/devices.ts';
import { PARTS } from '#lib/data/parts.ts';
import { hasReference } from '#lib/data/references.ts';

const comparable = (name: string) => name.trim().toLowerCase();

/** The known part with exactly this name, whatever the capitals. */
export const findLabel = (device: DeviceId, name: string): PartLabel | null =>
	DEVICES[device].parts.find((label) => comparable(PARTS[label].name) === comparable(name)) ?? null;

export interface NameChoices {
	/** Parts with an example photo. */
	pictured: PartLabel[];
	plain: PartLabel[];
}

/** Known parts that fit what was typed. All of them when nothing fits, or when one is already chosen. */
export function suggestNames(device: DeviceId, typed: string): NameChoices {
	const all = DEVICES[device].parts;
	const fitting = all.filter((label) => comparable(PARTS[label].name).includes(comparable(typed)));
	const shown = fitting.length === 0 || findLabel(device, typed) ? all : fitting;
	return {
		pictured: shown.filter((label) => hasReference(device, label)),
		plain: shown.filter((label) => !hasReference(device, label))
	};
}
