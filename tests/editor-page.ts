import { mount, unmount } from 'svelte';
import '../src/app.css';
import type { PartEditorProps } from '#lib/contracts/editor.ts';
import type { Part, Photo } from '#lib/contracts/part.ts';
import PartEditor from '#lib/editor/PartEditor.svelte';

/** Runs in the browser: shows the editor alone, with a drawn photo, and keeps what it saves. */
declare global {
	interface Window {
		saved: Part | null;
		openEditor: (options: Partial<PartEditorProps> & { width: number; height: number }) => Promise<void>;
		drawPhoto: (width: number, height: number) => Promise<Photo>;
	}
}

let editor: ReturnType<typeof mount> | null = null;

window.drawPhoto = async (width, height) => {
	const canvas = new OffscreenCanvas(width, height);
	const context = canvas.getContext('2d') as OffscreenCanvasRenderingContext2D;
	context.fillStyle = '#456';
	context.fillRect(0, 0, width, height);
	context.fillStyle = '#c96';
	context.fillRect(width * 0.3, height * 0.3, width * 0.2, height * 0.2);
	return { blob: await canvas.convertToBlob({ type: 'image/jpeg' }), width, height };
};

window.openEditor = async ({ width, height, ...props }) => {
	if (editor) await unmount(editor);
	window.saved = null;
	const photo = props.photo ?? (await window.drawPhoto(width, height));
	const onsave = (part: Part) => void (window.saved = part);
	const target = document.querySelector('.wrap') as HTMLElement;
	editor = mount(PartEditor, { target, props: { device: 'laptop', part: null, onsave, ...props, photo } });
};
