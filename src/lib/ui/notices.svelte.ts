const SHORT_MS = 3500;
/** Long enough to read a whole sentence, or to reach "Undo". */
const LONG_MS = 7000;
const SHORT_MESSAGE = 40;

interface NoticeOptions {
	undo?: () => void;
	/** For a message shown just before another screen opens: it stays there too. */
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
		const isShort = !this.undo && (this.message ?? '').length < SHORT_MESSAGE;
		this.#timer = setTimeout(() => this.hide(), isShort ? SHORT_MS : LONG_MS);
	}

	/** Called when another screen opens. */
	screenChanged() {
		if (this.#stays) this.#stays = false;
		else this.hide();
	}
}

export const notices = new Notices();
