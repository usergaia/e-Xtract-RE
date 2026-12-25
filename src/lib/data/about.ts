import type { Quote } from './advice.ts';

/** One-line descriptions, copied unchanged from their source. Replace a line or its link, never reword it. */
export const ABOUT = {
	fan: {
		text: 'any fan inside or attached to a computer case used for active cooling',
		source: 'Wikidata',
		url: 'https://www.wikidata.org/wiki/Q3182696'
	},
	hdd: {
		text: 'data storage device using magnetized rigid platters',
		source: 'Wikidata',
		url: 'https://www.wikidata.org/wiki/Q4439'
	},
	keyboard: {
		text: 'device comprising an arrangement of buttons or keys used to input text in computers',
		source: 'Wikidata',
		url: 'https://www.wikidata.org/wiki/Q250'
	},
	screw: {
		text: 'fastener that has a thread wrapped around a cylinder',
		source: 'Wikidata',
		url: 'https://www.wikidata.org/wiki/Q11022'
	},
	wifi: {
		text: 'controller card for a wireless network interface',
		source: 'Wikidata',
		url: 'https://www.wikidata.org/wiki/Q183177'
	},
	camera: {
		text: 'image sensor integrated with a lens, control electronics and an interface',
		source: 'Wikidata',
		url: 'https://www.wikidata.org/wiki/Q5026013'
	},
	usb: {
		text: 'the connectors (plugs and receptacles) for USB communications protocols and power',
		source: 'Wikidata',
		url: 'https://www.wikidata.org/wiki/Q41796309'
	},
	vib: {
		text: 'feature of communication devices that notify users by vibration',
		source: 'Wikidata',
		url: 'https://www.wikidata.org/wiki/Q2521791'
	},
	case: {
		text: 'enclosure that contains most of the components of a computer',
		source: 'Wikidata',
		url: 'https://www.wikidata.org/wiki/Q3975'
	},
	cmos: {
		text: "small, battery-backed memory component for storing a computer's BIOS settings",
		source: 'Wikidata',
		url: 'https://www.wikidata.org/wiki/Q1023883'
	},
	cooler: {
		text: 'removal of waste heat from a computer or computer component',
		source: 'Wikidata',
		url: 'https://www.wikidata.org/wiki/Q840551'
	},
	cpu: {
		text: 'central computer component that executes instructions',
		source: 'Wikidata',
		url: 'https://www.wikidata.org/wiki/Q5300'
	},
	gpu: {
		text: 'expansion card which generates a feed of output images to a display',
		source: 'Wikidata',
		url: 'https://www.wikidata.org/wiki/Q4308'
	},
	mboard: {
		text: 'main printed circuit board (PCB) for a computing device',
		source: 'Wikidata',
		url: 'https://www.wikidata.org/wiki/Q4321'
	},
	psu: {
		text: 'internal computer component that provides power to other components',
		source: 'Wikidata',
		url: 'https://www.wikidata.org/wiki/Q3972'
	},
	antenna: {
		text: 'electrical device which converts electric power into radio waves, and vice versa',
		source: 'Wikidata',
		url: 'https://www.wikidata.org/wiki/Q131214'
	},
	battery: {
		text: 'A lithium-ion battery is a lightweight, high-power battery used in computers and mobile phones.',
		source: 'Simple Wikipedia',
		url: 'https://simple.wikipedia.org/wiki/Lithium-ion_battery'
	},
	ram: {
		text: 'Random-access memory (or simply RAM) is the memory in a computer that is used for running programs and storing data for the running programs.',
		source: 'Simple Wikipedia',
		url: 'https://simple.wikipedia.org/wiki/Random-access_memory'
	},
	ssd: {
		text: 'A solid-state drive (SSD) is a data storage device, typically used in a computer.',
		source: 'Simple Wikipedia',
		url: 'https://simple.wikipedia.org/wiki/Solid-state_drive'
	},
	pcb: {
		text: 'A printed circuit board (PCB) is a board made for connecting electronic components together.',
		source: 'Simple Wikipedia',
		url: 'https://simple.wikipedia.org/wiki/Printed_circuit_board'
	},
	speaker: {
		text: 'A loudspeaker, which is also called a loud-speaker or speaker, is an item that is used to create the sound in radios, television sets, and electric musical instrument amplifier systems.',
		source: 'Simple Wikipedia',
		url: 'https://simple.wikipedia.org/wiki/Loudspeaker'
	}
} satisfies Record<string, Quote>;

export type AboutId = keyof typeof ABOUT;
