const HEX = 16;

/** True when these bytes are exactly the file this SHA-256 checksum was made from. */
export async function hasChecksum(bytes: Uint8Array<ArrayBuffer>, sha256: string): Promise<boolean> {
	const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
	return Array.from(digest, (byte) => byte.toString(HEX).padStart(2, '0')).join('') === sha256;
}
