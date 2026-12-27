import { EPA_BATTERIES, IFIXIT_SWOLLEN_BATTERY, LENOVO_POWER_SUPPLY } from './advice.ts';
import { US_EPA_EWASTE, IFIXIT_HOME, RECYCLING_MAP, SIMPLE_WIKIPEDIA_HOME, WIKIDATA_HOME } from './links.ts';

/** The short list on the home page. */
export const HOME_SOURCES = [
	{ role: 'Repair guides', name: 'iFixit', url: IFIXIT_HOME },
	{ role: 'Battery disposal', name: 'US EPA', url: EPA_BATTERIES },
	{ role: 'Power supply safety', name: 'Lenovo', url: LENOVO_POWER_SUPPLY },
	{ role: 'Part descriptions', name: 'Wikipedia and Wikidata', url: WIKIDATA_HOME },
	{ role: 'Drop-off points', name: 'Google Maps', url: RECYCLING_MAP }
];

/** The full list on the Sources page. */
export const SOURCES = [
	{
		topic: 'About',
		name: 'Wikidata',
		url: WIKIDATA_HOME,
		use: 'One-line descriptions of parts',
		terms: 'CC0'
	},
	{
		topic: 'About',
		name: 'Simple English Wikipedia',
		url: SIMPLE_WIKIPEDIA_HOME,
		use: 'Descriptions of batteries, RAM, SSDs and boards',
		terms: 'CC BY-SA'
	},
	{
		topic: 'Removal',
		name: 'iFixit',
		url: IFIXIT_HOME,
		use: 'Step-by-step repair guides',
		terms: 'CC BY-NC-SA'
	},
	{
		topic: 'Safety',
		name: 'iFixit',
		url: IFIXIT_SWOLLEN_BATTERY,
		use: 'Handling batteries and opening devices',
		terms: 'CC BY-NC-SA'
	},
	{ topic: 'Safety', name: 'Lenovo', url: LENOVO_POWER_SUPPLY, use: 'Power supplies', terms: 'Short quote' },
	{
		topic: 'Disposal',
		name: 'US Environmental Protection Agency',
		url: EPA_BATTERIES,
		use: 'Used batteries',
		terms: 'US government'
	},
	{
		topic: 'Drop-off',
		name: 'Google Maps',
		url: RECYCLING_MAP,
		use: 'Recycling sites near you',
		terms: 'Link'
	},
	{
		topic: 'Drop-off',
		name: 'US EPA',
		url: US_EPA_EWASTE,
		use: 'E-waste collection in the United States',
		terms: 'Link'
	}
];
