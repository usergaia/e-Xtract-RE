/** Line drawings for safety notes, on a 96 x 96 grid. */
export const PICTOGRAMS = {
	fire: '<path d="M50 10c3 15 21 23 21 45a23 23 0 0 1-46 0c0-10 5-17 10-22 1 7 4 10 8 11 3-11-1-22 7-34z"/><path d="M48 78c-7 0-11-5-11-11 0-7 7-9 10-16 6 5 12 10 12 17 0 6-4 10-11 10z"/>',
	'no-bin': '<path d="M20 28h56M38 28v-9h20v9M27 28l4 52h34l4-52"/><path d="M40 46l16 18M56 46 40 64"/>',
	question:
		'<circle cx="48" cy="48" r="36"/><path d="M37 38c0-7 5-11 11-11s11 4 11 10c0 8-11 8-11 17"/><path d="M48 67v.5"/>',
	unplug:
		'<path d="M6 48h20"/><path d="M26 34h12a6 6 0 0 1 6 6v16a6 6 0 0 1-6 6H26z"/><path d="M44 42h9M44 54h9"/><path d="M90 48H78M78 32h-4a10 10 0 0 0-10 10v12a10 10 0 0 0 10 10h4z"/><path d="M58 24l-3-9M66 22l4-8"/>',
	'low-battery':
		'<rect x="10" y="28" width="66" height="40" rx="7"/><path d="M76 41h8v14h-8"/><rect x="18" y="36" width="12" height="24" rx="2" fill="currentColor"/>',
	sharp:
		'<rect x="12" y="46" width="46" height="36" rx="6"/><path d="M24 46v-6h22v6"/><path d="M88 8 74 22"/><path d="M78 26l-8-8-8 8 8 8z"/><path d="M66 30 46 58"/><path d="M34 60l8 4-4 8 9 3"/>',
	swollen:
		'<path d="M14 38C28 20 58 20 72 38v20C58 76 28 76 14 58z"/><path d="M72 42h8v12h-8"/><path d="M43 34v28M43 34l-6 6M43 34l6 6M43 62l-6-6M43 62l6-6"/><path d="M43 16V8M43 80v8"/>',
	'wrist-strap':
		'<ellipse cx="36" cy="32" rx="24" ry="13"/><path d="M12 32v14c0 7 11 13 24 13s24-6 24-13V32"/><path d="M60 42c14 0 12 10 12 24"/><path d="M58 66h28M63 75h18M69 84h6"/>',
	'power-supply':
		'<rect x="8" y="22" width="80" height="54" rx="7"/><circle cx="36" cy="49" r="17"/><path d="M36 32v34M19 49h34"/><path d="M73 34l-8 15h10l-8 15"/>'
};

export type PictogramName = keyof typeof PICTOGRAMS;
