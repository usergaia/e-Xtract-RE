/** Small line icons, on a 24 x 24 grid. */
export const ICONS = {
	camera: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
	upload: '<path d="M12 16V4m-5 5 5-5 5 5M4 20h16"/>',
	back: '<path d="M15 5l-7 7 7 7"/>',
	external: '<path d="M9 5h10v10M19 5 6 18"/>',
	next: '<path d="M9 5l7 7-7 7"/>',
	plus: '<path d="M12 5v14M5 12h14"/>',
	minus: '<path d="M5 12h14"/>',
	keep: '<path d="M4 8l8-4 8 4v8l-8 4-8-4zM4 8l8 4 8-4M12 12v8"/>',
	sell: '<path d="M3.500 12V4.500H11L20.500 14 14 20.500z"/><circle cx="8" cy="9" r=".8"/>',
	recycle:
		'<path d="M4.500 11a7.800 7.800 0 0 1 13.700-4L20 9M20 4v5h-5M19.500 13a7.800 7.800 0 0 1-13.700 4L4 15M4 20v-5h5"/>'
};

export type IconName = keyof typeof ICONS;
