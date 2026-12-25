const SHORT_MS = 3500;
/** Long enough to read a sentence, or to reach "Undo". */
const LONG_MS = 7000;

interface NoticeOptions {
	undo?: () => void;
	/** Keeps the message when the next screen opens. */
	stays?: boolean;
}

/** The one small message at the bottom of the screen, such as "Fan removed" with "Undo". */
class Notices {
	message = $state<string | null>(null);
	undo = $state.raw<(() => void) | null>(null);
	#stays = false;
	#timer: ReturnType<typeof setTimeout> | undefined;

	show(message: string, { undo, stays = false }: NoticeOptions = {}) {
		this.message = message;
		this.undo = undo ?? null;
		this.#stays = stays;
		this.resume();
	}

	hide() {
		this.pause();
		this.message = null;
		this.undo = null;
		this.#stays = false;
	}

	/** While someone points at the message or tabs to its button, it doesn't disappear. */
	pause() {
		clearTimeout(this.#timer);
	}

	resume() {
		this.pause();
		this.#timer = setTimeout(() => this.hide(), this.undo || this.#stays ? LONG_MS : SHORT_MS);
	}

	/** Called when another screen opens. */
	screenChanged() {
		if (!this.#stays) this.hide();
	}
}

export const notices = new Notices();
