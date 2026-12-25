import type { DeviceId, PartLabel } from '#lib/contracts/part.ts';
import { ABOUT, type AboutId } from './about.ts';
import { ADVICE, type Advice, type AdviceId } from './advice.ts';
import { DEVICES } from './devices.ts';
import { hasReference } from './references.ts';

export interface PartInfo {
	name: string;
	article: 'a' | 'an' | '';
	/** What to type into iFixit, YouTube and Carousell. */
	searchTerm: string;
	about: AboutId;
	/** Shown on the part page before anything else. */
	warning?: AdviceId;
	/** Batteries are for recycling, not for selling. */
	disposal?: AdviceId;
}

const part = (
	name: string,
	article: PartInfo['article'],
	searchTerm: string,
	about: AboutId,
	extra: Pick<PartInfo, 'warning' | 'disposal'> = {}
): PartInfo => ({ name, article, searchTerm, about, ...extra });

export const PARTS: Record<PartLabel, PartInfo> = {
	battery: part('Battery', 'a', 'battery', 'battery', { warning: 'noSharpTools', disposal: 'tapeTerminals' }),
	fan: part('Fan', 'a', 'fan', 'fan'),
	'hard-drive': part('Hard drive', 'a', 'hard drive', 'hdd'),
	keyboard: part('Keyboard', 'a', 'keyboard', 'keyboard'),
	ram: part('RAM', '', 'RAM', 'ram'),
	'ram-covered': part('Covered RAM', '', 'RAM', 'ram'),
	screw: part('Screw', 'a', 'screw', 'screw'),
	'ssd-covered': part('Covered SSD', 'a', 'SSD', 'ssd'),
	'ssd-nvme': part('NVMe SSD', 'an', 'SSD', 'ssd'),
	'ssd-sata': part('SATA SSD', 'a', 'SSD', 'ssd'),
	'wifi-card': part('Wi-Fi card', 'a', 'wireless card', 'wifi'),
	'wifi-card-covered': part('Covered Wi-Fi card', 'a', 'wireless card', 'wifi'),
	Speaker: part('Speaker', 'a', 'speaker', 'speaker'),
	board: part('Main board', 'a', 'motherboard', 'pcb'),
	camera: part('Camera', 'a', 'camera', 'camera'),
	'charging-port': part('Charging port', 'a', 'charging port', 'usb'),
	rvib: part('Round vibration motor', 'a', 'vibration motor', 'vib'),
	svib: part('Square vibration motor', 'a', 'vibration motor', 'vib'),
	HDD: part('Hard drive', 'a', 'hard drive', 'hdd'),
	SSD: part('SSD', 'an', 'SSD', 'ssd'),
	'SSD-sata': part('SATA SSD', 'a', 'SSD', 'ssd'),
	case: part('Case', 'a', 'case', 'case'),
	cmos: part('CMOS battery', 'a', 'CMOS battery', 'cmos', { disposal: 'noTrash' }),
	cooler: part('CPU cooler', 'a', 'heat sink', 'cooler'),
	cpu: part('Processor', 'a', 'CPU', 'cpu'),
	gpu: part('Graphics card', 'a', 'graphics card', 'gpu'),
	mboard: part('Motherboard', 'a', 'motherboard', 'mboard'),
	psu: part('Power supply', 'a', 'power supply', 'psu', { warning: 'powerSupply' }),
	antenna: part('Antenna', 'an', 'antenna', 'antenna'),
	'phone-board': part('Phone board', 'a', 'circuit board', 'pcb'),
	'phone-speaker': part('Phone speaker', 'a', 'speaker', 'speaker'),
	'router-board': part('Router board', 'a', 'circuit board', 'pcb')
};

export const describePart = (label: PartLabel) => ABOUT[PARTS[label].about];

export const adviceFor = (id: AdviceId | undefined): Advice | null => (id ? ADVICE[id] : null);

/** Names that start with a brand or an abbreviation keep their capitals inside a sentence. */
const KEEPS_CAPITALS = /^(NVMe|Wi|[A-Z0-9]{2})/;

export const inSentence = (name: string) =>
	KEEPS_CAPITALS.test(name) ? name : name.charAt(0).toLowerCase() + name.slice(1);

export const withArticle = (label: PartLabel) => {
	const { article, name } = PARTS[label];
	return article ? `${article} ${inSentence(name)}` : inSentence(name);
};

/** Parts people mix up. Anything not listed falls back to the device's own list. */
const LOOK_ALIKES: Partial<Record<DeviceId, Partial<Record<PartLabel, PartLabel[]>>>> = {
	laptop: {
		'ssd-nvme': ['wifi-card', 'ram', 'ssd-sata'],
		'wifi-card': ['ssd-nvme', 'ram', 'ssd-sata'],
		ram: ['ssd-nvme', 'wifi-card', 'ssd-sata']
	},
	computer: { cmos: ['fan', 'cpu', 'cooler'], ram: ['gpu', 'SSD', 'mboard'], cooler: ['fan', 'cpu', 'psu'] },
	smartphone: { rvib: ['svib', 'camera', 'Speaker'], svib: ['rvib', 'Speaker', 'camera'] }
};

const CHOICES_SHOWN = 4;

/** Parts to compare with when someone isn't sure: the scanner's guess first, all with an example photo. */
export const lookAlikes = (device: DeviceId, label: PartLabel): PartLabel[] =>
	[...new Set([label, ...(LOOK_ALIKES[device]?.[label] ?? []), ...DEVICES[device].parts])]
		.filter((candidate) => hasReference(device, candidate))
		.slice(0, CHOICES_SHOWN);
