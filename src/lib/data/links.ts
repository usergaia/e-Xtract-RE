const query = encodeURIComponent;

export const RECYCLING_MAP = `https://www.google.com/maps/search/?api=1&query=${query('e-waste recycling near me')}`;
export const US_EPA_EWASTE =
	'https://www.epa.gov/recycle/electronics-donation-and-recycling?trk=article-ssr-frontend-pulse_little-text-block';
export const IFIXIT_HOME = 'https://www.ifixit.com/';
export const WIKIDATA_HOME = 'https://www.wikidata.org/';
export const SIMPLE_WIKIPEDIA_HOME = 'https://simple.wikipedia.org/';

export const carousellSearch = (terms: string) => `https://www.carousell.ph/search/${query(terms)}`;
export const youtubeSearch = (terms: string) =>
	`https://www.youtube.com/results?search_query=${query(terms)}`;
export const ifixitGuideSearch = (terms: string, limit: number) =>
	`https://www.ifixit.com/api/2.0/search/${query(terms)}?filter=guide&limit=${limit}`;
