/**
 * Every word the app says, by screen. Names of devices and parts, descriptions of our
 * sources and quotes from other sites live in data/.
 * Style: short, plain, sentence case, contractions, no jargon.
 */
const plural = (count: number, one: string, many: string) => `${count} ${count === 1 ? one : many}`;

export const text = {
	app: {
		name: 'e-Xtract',
		title: (page: string) => `${page} | e-Xtract`,
		description:
			'Take a photo of an opened phone, laptop, computer or router and find out what its parts are.',
		home: 'e-Xtract home',
		mainNav: 'Main',
		footerNav: 'Footer',
		privacy: 'Your photos never leave your device. We don’t collect any personal information.',
		nonCommercial: 'Non-commercial project',
		opensNewTab: 'opens in a new tab',
		from: 'From',
		notFound: 'Page not found',
		notFoundHelp: 'The link may be old, or the address has a typo.',
		problem: 'Something went wrong',
		problemHelp: 'Reload the page to try again.',
		goHome: 'Go to the home page',
		creditsTo: 'Built upon the original work of',
		phaethonMentioned: 'Phaethon'
	},
	nav: { how: 'How it works', scans: 'Past scans', sources: 'Sources', credits: 'Photo credits' },
	home: {
		title: 'See what’s inside your device',
		intro:
			'Open a phone, laptop, computer or router and take a photo. e-Xtract helps you work out what each part is, how to remove it and where it can go next.',
		start: 'Start a scan',
		picture: 'An opened laptop with its battery and SSD lifted out above it',
		pictureBattery: 'Battery',
		pictureSsd: 'NVMe SSD',
		how: 'How it works',
		photoStep: 'Open it and take a photo',
		photoStepHelp: 'Get the whole device in the frame.',
		photoStepPicture: 'The whole laptop inside a camera frame',
		checkStep: 'Check each part',
		checkStepHelp: 'Not sure what something is? Compare it with example photos.',
		checkStepPicture:
			'The same laptop with its battery, fan and SSD outlined, and one part marked with a question mark',
		planStep: 'Choose what’s next',
		planStepHelp: 'Find a removal guide, a price or a drop-off point.',
		sources: 'Where the advice comes from',
		sourcesHelp: 'Every repair and safety tip links to the original.'
	},
	steps: {
		label: 'Progress',
		device: 'Device',
		safety: 'Safety',
		photo: 'Photo',
		check: 'Check',
		parts: 'Parts',
		back: 'Back'
	},
	device: { title: 'What are you opening?', kinds: (count: number) => `${count} types of parts` },
	safety: { title: 'Before you open it', next: 'Continue' },
	photo: {
		title: 'Take a photo',
		help: 'Get the whole opened device in the frame. Shoot from above, with your hands out of the way.',
		take: 'Take photo',
		upload: 'Upload photo',
		preview: 'Your photo'
	},
	scanning: {
		downloading: 'Getting ready',
		preparing: 'Starting the scanner',
		scanning: 'Looking for parts',
		staysHere: 'Your photo stays on your device.',
		cancel: 'Cancel',
		retry: 'Try again',
		reload: 'Reload'
	},
	scanErrors: {
		'new-version': 'Reload to get the new version of e-Xtract.',
		'download-failed': 'The scanner couldn’t download. Check your connection and try again.',
		'unreadable-photo': 'That photo couldn’t be opened. Try another one.',
		'out-of-memory': 'Your device ran out of memory. Close other tabs and try again.',
		'engine-failed': 'The scanner stopped working. Try again, or use another browser.'
	},
	check: {
		count: (index: number, total: number) => `${index} of ${total} to check`,
		isIt: (partWithArticle: string) => `Is this ${partWithArticle}?`,
		match: (percent: number) => `${percent}% match`,
		yes: 'Yes',
		no: 'No',
		unsure: 'Not sure',
		compare: 'Which one looks like yours?',
		noneOfThese: 'None of these',
		stillUnsure: 'Still not sure',
		whatIsIt: 'What is it?',
		somethingElse: 'Something else',
		notAPart: 'Not a part'
	},
	parts: {
		found: (count: number) => `${plural(count, 'part', 'parts')} found`,
		help: 'Select a part to see how to remove it and what to do with it.',
		possibly: (partWithArticle: string) => `Possibly ${partWithArticle}`,
		unknown: 'Unknown part',
		notConfirmed: 'Not confirmed',
		add: 'Add a missing part',
		saveImage: 'Save image',
		imageSaved: 'Image saved',
		imageTitle: (device: string, count: number) => `${device}: ${plural(count, 'part', 'parts')} found`,
		done: 'Done',
		none: 'No parts found',
		noneHelp: 'Try another photo with the whole device in the frame, or mark the parts yourself.',
		tryAgain: 'Try again',
		mark: 'Mark a part',
		added: (part: string) => `${part} added`,
		removed: (part: string) => `${part} removed`,
		changed: 'Changes saved',
		undo: 'Undo'
	},
	part: {
		askAgain: 'You haven’t confirmed this part yet.',
		compare: 'Compare photos',
		edit: 'Edit',
		remove: 'Remove from list',
		removeIt: 'Remove it',
		removeItHelp: 'Find step-by-step guides for your model on iFixit.',
		findGuide: 'Find a guide',
		plan: 'What do you want to do with it?',
		plans: {
			keep: { name: 'Keep', help: 'Use it again' },
			sell: { name: 'Sell', help: 'Check what it’s worth' },
			recycle: { name: 'Recycle', help: 'Find a drop-off point' }
		},
		prices: 'See prices on Carousell',
		maps: 'Open Google Maps',
		usepa: 'E-Waste Recycling Guide from the US EPA',
		next: (part: string) => `Next: ${part}`,
		all: 'All parts'
	},
	guides: {
		title: (part: string | null) => (part ? `${part} removal guides` : 'Removal guides'),
		model: 'Device model',
		optional: '(optional for custom-built computers)',
		example: (model: string) => `Example: ${model}`,
		search: 'Search',
		searching: 'Searching',
		results: 'Guides on iFixit',
		resultsHelp: 'Pick the one that matches your model.',
		difficulty: (level: string) => `${level} difficulty`,
		none: 'No guides found',
		noneHelp: 'Try a shorter model name.',
		youtube: 'Search on YouTube',
		failed: 'Couldn’t load the guides',
		failedHelp: 'Check your connection and try again.',
		needModel: 'Enter your device model first.'
	},
	editor: {
		addTitle: 'Mark the part',
		editTitle: 'Edit part',
		help: 'Drag a box around it, or trace its shape with Freehand. Zoom in for small parts.',
		tool: 'Drawing tool',
		tools: { box: 'Box', freehand: 'Freehand', move: 'Move photo' },
		zoomIn: 'Zoom in',
		zoomOut: 'Zoom out',
		clear: 'Clear',
		closeUp: 'Use a close-up photo',
		changeCloseUp: 'Change photo',
		useScanPhoto: 'Use scan photo',
		drawingArea:
			'Your photo. Drag to mark a part. With a keyboard, press Enter to place a box, arrow keys to move it, and Shift with arrow keys to resize it.',
		name: 'Name',
		nameExample: 'Search, or type your own',
		ownName: (name: string) => `It will be saved as “${name}”.`,
		unsure: 'Not sure',
		add: 'Add part',
		save: 'Save changes',
		needPlace: 'Mark the part in the photo first.',
		needName: 'Choose or type a name, or select “Not sure”.'
	},
	scans: {
		title: 'Past scans',
		empty: 'Your scans will show up here.',
		open: 'Open',
		remove: 'Delete',
		removed: 'Scan deleted',
		full: 'There’s no room left to save this scan. Delete some past scans to make space.',
		unavailable: 'This browser doesn’t let e-Xtract save scans.'
	},
	sources: {
		title: 'Sources',
		help: 'Descriptions, repair guides and safety advice come from these sites. Follow a link to read the original.'
	},
	credits: {
		title: 'Photo credits',
		thanks:
			'Thanks to the people who took these photos and let others use them. We cropped some and removed some backgrounds. Our edited versions are shared under the same licenses.',
		devices: 'Devices',
		parts: 'Example parts'
	}
};
