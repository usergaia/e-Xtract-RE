import type { DeviceId, PartLabel } from '#lib/contracts/part.ts';
import type { Credit } from './credits.ts';

/** Example photos for "Which one looks like yours?", by device and part, with their credits. */
const REFERENCES: Partial<Record<string, Credit>> = {
	smartphone_battery: {
		title: 'iPhone 6 Teardown',
		author: 'iFixit, Miroslav Djuric',
		license: 'CC BY-NC-SA 3.0',
		licenseUrl: 'https://creativecommons.org/licenses/by-nc-sa/3.0/',
		url: 'https://www.ifixit.com/Teardown/iPhone+6+Teardown/29213'
	},
	smartphone_board: {
		title: 'iPhone 6 Teardown',
		author: 'iFixit, Miroslav Djuric',
		license: 'CC BY-NC-SA 3.0',
		licenseUrl: 'https://creativecommons.org/licenses/by-nc-sa/3.0/',
		url: 'https://www.ifixit.com/Teardown/iPhone+6+Teardown/29213'
	},
	smartphone_camera: {
		title: 'iPhone 6 Teardown',
		author: 'iFixit, Miroslav Djuric',
		license: 'CC BY-NC-SA 3.0',
		licenseUrl: 'https://creativecommons.org/licenses/by-nc-sa/3.0/',
		url: 'https://www.ifixit.com/Teardown/iPhone+6+Teardown/29213'
	},
	'smartphone_charging-port': {
		title: 'iPhone 6 Teardown',
		author: 'iFixit, Miroslav Djuric',
		license: 'CC BY-NC-SA 3.0',
		licenseUrl: 'https://creativecommons.org/licenses/by-nc-sa/3.0/',
		url: 'https://www.ifixit.com/Teardown/iPhone+6+Teardown/29213'
	},
	smartphone_Speaker: {
		title: 'iPhone 6 Teardown',
		author: 'iFixit, Miroslav Djuric',
		license: 'CC BY-NC-SA 3.0',
		licenseUrl: 'https://creativecommons.org/licenses/by-nc-sa/3.0/',
		url: 'https://www.ifixit.com/Teardown/iPhone+6+Teardown/29213'
	},
	smartphone_svib: {
		title: 'iPhone 6 Teardown',
		author: 'iFixit, Miroslav Djuric',
		license: 'CC BY-NC-SA 3.0',
		licenseUrl: 'https://creativecommons.org/licenses/by-nc-sa/3.0/',
		url: 'https://www.ifixit.com/Teardown/iPhone+6+Teardown/29213'
	},
	smartphone_rvib: {
		title: 'Google Pixel 6a Vibrator Replacement',
		author: 'iFixit contributors',
		license: 'CC BY-NC-SA 3.0',
		licenseUrl: 'https://creativecommons.org/licenses/by-nc-sa/3.0/',
		url: 'https://www.ifixit.com/Guide/Google+Pixel+6a+Vibrator+Replacement/152517'
	},
	laptop_battery: {
		title: 'Dell Li-Ion Battery YRDD6-1339',
		author: 'Raimond Spekking',
		license: 'CC BY-SA 4.0',
		licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
		url: 'https://commons.wikimedia.org/wiki/File:Dell_Li-Ion_Battery_YRDD6-1339.jpg'
	},
	laptop_fan: {
		title: 'MacBook Pro 16" 2019 Teardown',
		author: 'iFixit, Taylor Dixon',
		license: 'CC BY-NC-SA 3.0',
		licenseUrl: 'https://creativecommons.org/licenses/by-nc-sa/3.0/',
		url: 'https://www.ifixit.com/Teardown/MacBook+Pro+16-Inch+2019+Teardown/128106'
	},
	laptop_ram: {
		title: 'Samsung-1GB-DDR2-Laptop-RAM',
		author: 'Evan-Amos',
		license: 'Public domain',
		licenseUrl: null,
		url: 'https://commons.wikimedia.org/wiki/File:Samsung-1GB-DDR2-Laptop-RAM.jpg'
	},
	'laptop_ssd-nvme': {
		title: 'Western Digital SN850X NVME solid state drive 8TB front side',
		author: '4300streetcar',
		license: 'CC BY 4.0',
		licenseUrl: 'https://creativecommons.org/licenses/by/4.0/',
		url: 'https://commons.wikimedia.org/wiki/File:Western_Digital_SN850X_NVME_solid_state_drive_8TB_front_side.jpg'
	},
	'laptop_ssd-sata': {
		title: 'Crucial SSD MX300 525GB-8478',
		author: 'Raimond Spekking',
		license: 'CC BY-SA 4.0',
		licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
		url: 'https://commons.wikimedia.org/wiki/File:Crucial_SSD_MX300_525GB-8478.jpg'
	},
	'laptop_wifi-card': {
		title: 'Atheros AR2B22-0011',
		author: 'Raimond Spekking',
		license: 'CC BY-SA 4.0',
		licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
		url: 'https://commons.wikimedia.org/wiki/File:Atheros_AR2B22-0011.jpg'
	},
	computer_mboard: {
		title: 'Mac Pro 2019 Teardown',
		author: 'iFixit, Jeff Suovanen',
		license: 'CC BY-NC-SA 3.0',
		licenseUrl: 'https://creativecommons.org/licenses/by-nc-sa/3.0/',
		url: 'https://www.ifixit.com/Teardown/Mac+Pro+2019+Teardown/128922'
	},
	computer_ram: {
		title: 'Mac Pro Late 2013 Teardown',
		author: 'iFixit, Andrew Optimus Goldheart',
		license: 'CC BY-NC-SA 3.0',
		licenseUrl: 'https://creativecommons.org/licenses/by-nc-sa/3.0/',
		url: 'https://www.ifixit.com/Teardown/Mac+Pro+Late+2013+Teardown/20778'
	},
	computer_cpu: {
		title: 'Mac Pro Late 2013 Teardown',
		author: 'iFixit, Andrew Optimus Goldheart',
		license: 'CC BY-NC-SA 3.0',
		licenseUrl: 'https://creativecommons.org/licenses/by-nc-sa/3.0/',
		url: 'https://www.ifixit.com/Teardown/Mac+Pro+Late+2013+Teardown/20778'
	},
	computer_gpu: {
		title: 'Mac Pro 2019 Teardown',
		author: 'iFixit, Jeff Suovanen',
		license: 'CC BY-NC-SA 3.0',
		licenseUrl: 'https://creativecommons.org/licenses/by-nc-sa/3.0/',
		url: 'https://www.ifixit.com/Teardown/Mac+Pro+2019+Teardown/128922'
	},
	computer_psu: {
		title: 'ATX Computer power supply unit',
		author: 'Dmitry Makeev',
		license: 'CC BY-SA 4.0',
		licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
		url: 'https://commons.wikimedia.org/wiki/File:ATX_Computer_power_supply_unit.jpg'
	},
	computer_SSD: {
		title: 'Crucial SSD MX300 525GB-8478',
		author: 'Raimond Spekking',
		license: 'CC BY-SA 4.0',
		licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
		url: 'https://commons.wikimedia.org/wiki/File:Crucial_SSD_MX300_525GB-8478.jpg'
	},
	computer_fan: {
		title: 'Mac Pro Late 2013 Teardown',
		author: 'iFixit, Andrew Optimus Goldheart',
		license: 'CC BY-NC-SA 3.0',
		licenseUrl: 'https://creativecommons.org/licenses/by-nc-sa/3.0/',
		url: 'https://www.ifixit.com/Teardown/Mac+Pro+Late+2013+Teardown/20778'
	},
	computer_cmos: {
		title: 'Lifetec LT9303 - Motherboard - Toshiba CR2032-1130',
		author: 'Raimond Spekking',
		license: 'CC BY-SA 4.0',
		licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
		url: 'https://commons.wikimedia.org/wiki/File:Lifetec_LT9303_-_Motherboard_-_Toshiba_CR2032-1130.jpg'
	},
	computer_cooler: {
		title: 'Dell Optiplex SX280 Heat Sink Replacement',
		author: 'iFixit contributors',
		license: 'CC BY-NC-SA 3.0',
		licenseUrl: 'https://creativecommons.org/licenses/by-nc-sa/3.0/',
		url: 'https://www.ifixit.com/Guide/Dell+Optiplex+SX280+Heat+Sink+Replacement/3803'
	},
	'telecom_router-board': {
		title: 'Fritz!Box 7590 - board-1739',
		author: 'Raimond Spekking',
		license: 'CC BY-SA 4.0',
		licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
		url: 'https://commons.wikimedia.org/wiki/File:Fritz!Box_7590_-_board-1739.jpg'
	},
	telecom_antenna: {
		title: 'Fritz!Box 7590 - Airgain N2415DAMR, N2415DAML, and N2420DGC2L-1744',
		author: 'Raimond Spekking',
		license: 'CC BY-SA 4.0',
		licenseUrl: 'https://creativecommons.org/licenses/by-sa/4.0/',
		url: 'https://commons.wikimedia.org/wiki/File:Fritz!Box_7590_-_Airgain_N2415DAMR,_N2415DAML,_and_N2420DGC2L-1744.jpg'
	}
};

const key = (device: DeviceId, label: PartLabel) => `${device}_${label}`;

export const hasReference = (device: DeviceId, label: PartLabel) => key(device, label) in REFERENCES;

export const referenceImage = (device: DeviceId, label: PartLabel) =>
	`/images/reference/${key(device, label)}.webp`;

export const referenceCredits = () =>
	Object.entries(REFERENCES).flatMap(([name, credit]) =>
		credit ? [{ image: `/images/reference/${name}.webp`, credit }] : []
	);
