import type { DeviceId, PartLabel } from '#lib/contracts/part.ts';
import type { AdviceId } from './advice.ts';

export interface DeviceInfo {
	name: string;
	/** Example for the "Device model" field. */
	exampleModel: string;
	/** Custom-built computers have no model name. */
	modelOptional: boolean;
	safety: AdviceId[];
	/** Every type of part the model for this device knows, most useful first. */
	parts: PartLabel[];
}

/** What we look up on iFixit when a computer has no model name. Their guides use these words. */
export const CUSTOM_BUILT = 'Desktop PC';

export const DEVICES: Record<DeviceId, DeviceInfo> = {
	smartphone: {
		name: 'Smartphone',
		exampleModel: 'Redmi Note 8',
		modelOptional: false,
		safety: ['dischargePhone', 'noSharpTools', 'swollenBattery'],
		parts: ['battery', 'board', 'camera', 'charging-port', 'Speaker', 'rvib', 'svib']
	},
	laptop: {
		name: 'Laptop',
		exampleModel: 'Acer Aspire 5',
		modelOptional: false,
		safety: ['unplugLaptop', 'noSharpTools', 'swollenBattery'],
		parts: [
			'battery',
			'fan',
			'hard-drive',
			'keyboard',
			'ram',
			'ram-covered',
			'screw',
			'ssd-nvme',
			'ssd-sata',
			'ssd-covered',
			'wifi-card',
			'wifi-card-covered'
		]
	},
	computer: {
		name: 'Computer',
		exampleModel: 'Dell OptiPlex 960',
		modelOptional: true,
		safety: ['unplugComputer', 'antiStatic', 'powerSupply'],
		parts: ['mboard', 'cpu', 'cooler', 'ram', 'gpu', 'psu', 'HDD', 'SSD', 'SSD-sata', 'fan', 'cmos', 'case']
	},
	telecom: {
		name: 'Router or landline',
		exampleModel: 'TP-Link Archer C7',
		modelOptional: false,
		safety: ['usedBatteryEnergy', 'noSharpTools'],
		parts: ['router-board', 'antenna', 'phone-board', 'phone-speaker']
	}
};

export const DEVICE_IDS = Object.keys(DEVICES) as DeviceId[];

export const deviceImage = (device: DeviceId) => `/images/devices/${device}.webp`;
