/**
 * The words every module shares. A change here concerns the scanner, storage, the editor and the screens.
 */
export type DeviceId = 'smartphone' | 'laptop' | 'computer' | 'telecom';

/** A class name exactly as the models return it. Display names live in data/parts.ts. */
export type PartLabel =
	| 'battery'
	| 'board'
	| 'camera'
	| 'charging-port'
	| 'Speaker'
	| 'rvib'
	| 'svib'
	| 'fan'
	| 'hard-drive'
	| 'keyboard'
	| 'ram'
	| 'ram-covered'
	| 'screw'
	| 'ssd-covered'
	| 'ssd-nvme'
	| 'ssd-sata'
	| 'wifi-card'
	| 'wifi-card-covered'
	| 'HDD'
	| 'SSD'
	| 'SSD-sata'
	| 'case'
	| 'cmos'
	| 'cooler'
	| 'cpu'
	| 'gpu'
	| 'mboard'
	| 'psu'
	| 'antenna'
	| 'phone-board'
	| 'phone-speaker'
	| 'router-board';

export type Point = readonly [x: number, y: number];

/** Every coordinate is a fraction (0 to 1) of the upright photo, never pixels. */
export type Box = readonly [left: number, top: number, right: number, bottom: number];

export interface Size {
	width: number;
	height: number;
}

/** A photo the app works with: upright, at most MAX_PHOTO_EDGE on its long side. See photo/load-photo.ts. */
export interface Photo extends Size {
	blob: Blob;
}

export type PartStatus =
	/** Found by the scanner, still to be checked by the person. */
	| 'to-check'
	| 'confirmed'
	/** The person looked and isn't sure: shown as "Possibly a …", or "Unknown part" without a name. */
	| 'unsure';

export type Plan = 'keep' | 'sell' | 'recycle';

export interface Part {
	id: string;
	/** null when the part isn't one of the known types; then customName may hold a typed name. */
	label: PartLabel | null;
	customName: string | null;
	status: PartStatus;
	/** How sure the scanner was, 0 to 1. null for parts marked by hand. */
	score: number | null;
	box: Box;
	/** Freehand shape, as fractions of the box. null for a plain box. */
	outline: Point[] | null;
	/** Box or shape was drawn by the person, so it is shown exactly, without extra margin. */
	drawnByHand: boolean;
	/** A separate close-up. When set, box refers to this photo and not to the scan photo. */
	closeUp: Photo | null;
	plan: Plan | null;
}
