import type { Scanner } from '#lib/contracts/scanner.ts';
import { WorkerScanner } from './worker-scanner.ts';

/** Finds parts in photos, on this device. Costs nothing until the first scan. */
export const createScanner = (): Scanner => new WorkerScanner();
