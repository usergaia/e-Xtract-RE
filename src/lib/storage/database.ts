const DATABASE_NAME = 'e-xtract';
/** To change what is stored, raise this by one and add the step to `upgrade`. Never change an old step. */
const DATABASE_VERSION = 1;
const SCANS = 'scans';
export const BY_DATE = 'createdAt';

function upgrade(database: IDBDatabase, oldVersion: number) {
	if (oldVersion < 1) database.createObjectStore(SCANS, { keyPath: 'id' }).createIndex(BY_DATE, BY_DATE);
}

const openDatabase = () =>
	new Promise<IDBDatabase>((resolve, reject) => {
		const request = indexedDB.open(DATABASE_NAME, DATABASE_VERSION);
		request.onupgradeneeded = ({ oldVersion }) => upgrade(request.result, oldVersion);
		request.onsuccess = () => resolve(request.result);
		request.onerror = () => reject(request.error);
	});

/** The browser's database with past scans. Opens at the first use, and again if the browser closed it. */
export class ScanDatabase {
	#connection: Promise<IDBDatabase> | null = null;

	/** Does one thing with the stored scans. Resolves once it is safely written. */
	async run<T>(mode: IDBTransactionMode, work: (scans: IDBObjectStore) => IDBRequest<T>): Promise<T> {
		const database = await this.#connect();
		return new Promise((resolve, reject) => {
			const transaction = database.transaction(SCANS, mode);
			const request = work(transaction.objectStore(SCANS));
			transaction.oncomplete = () => resolve(request.result);
			transaction.onabort = () => reject(transaction.error);
		});
	}

	async #connect() {
		this.#connection ??= openDatabase();
		try {
			const database = await this.#connection;
			const forget = () => (this.#connection = null);
			database.onclose = forget;
			// Another tab has a newer version of the app: make room for its upgrade.
			database.onversionchange = () => {
				database.close();
				forget();
			};
			return database;
		} catch (cause) {
			this.#connection = null;
			throw new Error('This browser doesn’t allow storage', { cause });
		}
	}
}
