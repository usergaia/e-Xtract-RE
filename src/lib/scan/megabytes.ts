const BYTES_PER_MEGABYTE = 1_000_000;

export const inMegabytes = (bytes: number) => Math.round(bytes / BYTES_PER_MEGABYTE);
