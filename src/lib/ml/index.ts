import type { Scanner } from '#lib/contracts/scanner.ts';
import { WorkerScanner, type DeviceNotes } from './worker-scanner.ts';

/** Shared by all scanners of a visit: the screens free theirs after each scan. */
const notes: DeviceNotes = { graphicsCardFailed: false };

/** Finds parts in photos, on this device. Costs nothing until the first scan. */
export const createScanner = (): Scanner => new WorkerScanner(notes);
