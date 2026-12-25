import type { DeviceId, Part, Photo } from './part.ts';

/** Props of editor/PartEditor.svelte, the "Mark the part" screen. */
export interface PartEditorProps {
	device: DeviceId;
	/** The scan photo. A part's own close-up, if any, is in part.closeUp. */
	photo: Photo;
	/** null to add a new part. */
	part: Part | null;
	/** Called with a complete part once it has a place and a name (or "Not sure"). */
	onsave: (part: Part) => void;
}
