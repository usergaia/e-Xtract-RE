import type { DeviceId } from '#lib/contracts/part.ts';

/** What this browser tab remembers between reloads. The scan itself is in the scan store. */
export interface Visit {
	device: DeviceId | null;
	scanId: string | null;
	/** How many parts there were to check when the scan was opened, for "2 of 3 to check". */
	toCheck: number;
	/** The model someone typed, for each kind of device. */
	models: Partial<Record<DeviceId, string>>;
}

export interface VisitMemory {
	read(): Visit;
	write(visit: Visit): void;
}

const KEY = 'e-xtract-visit';
const EMPTY: Visit = { device: null, scanId: null, toCheck: 0, models: {} };

/** Browsers can block sessionStorage. Then the app works too, it only forgets this on reload. */
export const tabMemory: VisitMemory = {
	read() {
		try {
			const saved: unknown = JSON.parse(sessionStorage.getItem(KEY) ?? '{}');
			return { ...EMPTY, ...(saved as Partial<Visit>) };
		} catch {
			return EMPTY;
		}
	},
	write(visit) {
		try {
			sessionStorage.setItem(KEY, JSON.stringify(visit));
		} catch {
			// Nothing to do: see above.
		}
	}
};
