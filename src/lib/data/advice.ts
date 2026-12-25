import type { PictogramName } from '#lib/ui/pictograms.ts';

/** Someone else's words, with a link to where they said it. */
export interface Quote {
	text: string;
	source: string;
	url: string;
}

export interface Advice extends Quote {
	pictogram: PictogramName;
}

const IFIXIT_GUIDE = 'https://www.ifixit.com/Guide';
export const LENOVO_POWER_SUPPLY =
	'https://download.lenovo.com/pccbbs/pubs/p520/html_en/en/Power_supply_statement.html';
export const IFIXIT_SWOLLEN_BATTERY = 'https://www.ifixit.com/Wiki/What_to_do_with_a_swollen_battery';
export const EPA_BATTERIES = 'https://www.epa.gov/recycle/used-lithium-ion-batteries';

/**
 * Exact sentences from the source. Swap a sentence or its link, never reword it.
 * "…" marks where a longer sentence was cut.
 */
export const ADVICE = {
	unplugLaptop: {
		pictogram: 'unplug',
		text: 'Before you start the repair, turn off your laptop and unplug the charger.',
		source: 'iFixit',
		url: `${IFIXIT_GUIDE}/x/167284`
	},
	dischargePhone: {
		pictogram: 'low-battery',
		text: 'For your safety, discharge your battery below 25% before disassembling your phone.',
		source: 'iFixit',
		url: `${IFIXIT_GUIDE}/x/147166`
	},
	noSharpTools: {
		pictogram: 'sharp',
		text: 'Don’t jab the battery with any sharp tools.',
		source: 'iFixit',
		url: `${IFIXIT_GUIDE}/x/147166`
	},
	swollenBattery: {
		pictogram: 'swollen',
		text: '…don’t operate your device with a swollen battery.',
		source: 'iFixit',
		url: IFIXIT_SWOLLEN_BATTERY
	},
	unplugComputer: {
		pictogram: 'unplug',
		text: 'Unplug the computer from the power supply before any maintenance or disassembly.',
		source: 'iFixit',
		url: `${IFIXIT_GUIDE}/x/41643`
	},
	antiStatic: {
		pictogram: 'wrist-strap',
		text: 'Be sure to wear an anti-static bracelet or use an anti-static mat…',
		source: 'iFixit',
		url: `${IFIXIT_GUIDE}/x/41643`
	},
	powerSupply: {
		pictogram: 'power-supply',
		text: 'Disassembling of these components might cause fire or might even result in death.',
		source: 'Lenovo, on power supplies',
		url: LENOVO_POWER_SUPPLY
	},
	usedBatteryEnergy: {
		pictogram: 'low-battery',
		text: 'Even used batteries can have enough energy to injure or start fires.',
		source: 'US EPA',
		url: EPA_BATTERIES
	},
	tapeTerminals: {
		pictogram: 'fire',
		text: 'To prevent fires, tape battery terminals and/or place lithium-ion batteries in separate plastic bags.',
		source: 'US EPA',
		url: EPA_BATTERIES
	},
	noTrash: {
		pictogram: 'no-bin',
		text: 'Do not throw batteries into trash or recycling bins.',
		source: 'iFixit',
		url: IFIXIT_SWOLLEN_BATTERY
	}
} satisfies Record<string, Advice>;

export type AdviceId = keyof typeof ADVICE;
