/** Who took a photo, and under which license it is used. */
export interface Credit {
	title: string;
	author: string;
	license: string;
	licenseUrl: string | null;
	url: string;
}

export interface CreditedPhoto {
	image: string;
	credit: Credit;
}

/** Photos of whole devices, on the home page and the device picker. */
export const DEVICE_PHOTOS: CreditedPhoto[] = [
	{
		image: '/images/devices/laptop.webp',
		credit: {
			title: 'Acer Aspire 5 battery guide',
			author: 'iFixit contributors',
			license: 'CC BY-NC-SA 3.0',
			licenseUrl: 'https://creativecommons.org/licenses/by-nc-sa/3.0/',
			url: 'https://www.ifixit.com/Guide/x/167284'
		}
	},
	{
		image: '/images/devices/computer.webp',
		credit: {
			title: 'Desktop PC motherboard guide',
			author: 'iFixit contributors',
			license: 'CC BY-NC-SA 3.0',
			licenseUrl: 'https://creativecommons.org/licenses/by-nc-sa/3.0/',
			url: 'https://www.ifixit.com/Guide/x/41643'
		}
	},
	{
		image: '/images/devices/telecom.webp',
		credit: {
			title: 'Router teardown',
			author: 'iFixit contributors',
			license: 'CC BY-NC-SA 3.0',
			licenseUrl: 'https://creativecommons.org/licenses/by-nc-sa/3.0/',
			url: 'https://www.ifixit.com/Teardown/x/20268'
		}
	},
	{
		image: '/images/devices/smartphone.webp',
		credit: {
			title: 'Redmi Note 8 battery guide',
			author: 'iFixit contributors',
			license: 'CC BY-NC-SA 3.0',
			licenseUrl: 'https://creativecommons.org/licenses/by-nc-sa/3.0/',
			url: 'https://www.ifixit.com/Guide/x/147166'
		}
	}
];
