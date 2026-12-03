/**
 * Display settings: colour scheme and motion. "system" follows the device setting and is
 * stored as no value at all. The inline script in app.html applies the saved values before the
 * first paint; this module keeps them in sync afterwards, including across open tabs.
 */
export type ThemeChoice = 'system' | 'light' | 'dark';
export type MotionChoice = 'system' | 'full' | 'reduce';

export const THEME_KEY = 'color-scheme';
export const MOTION_KEY = 'motion';
export const SIDEBAR_KEY = 'sidebar';

export function parseTheme(value: string | null | undefined): ThemeChoice {
	return value === 'light' || value === 'dark' ? value : 'system';
}

export function parseMotion(value: string | null | undefined): MotionChoice {
	return value === 'full' || value === 'reduce' ? value : 'system';
}

function read(key: string): string | null {
	try {
		return localStorage.getItem(key);
	} catch {
		return null;
	}
}

function write(key: string, value: string | null): void {
	try {
		if (value === null) localStorage.removeItem(key);
		else localStorage.setItem(key, value);
	} catch {
		// Storage can be blocked. The setting still applies to this page.
	}
}

function applyTheme(choice: ThemeChoice): void {
	const meta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
	if (meta) meta.content = choice === 'system' ? 'light dark' : choice;
}

function applyMotion(choice: MotionChoice): void {
	if (choice === 'system') delete document.documentElement.dataset.motion;
	else document.documentElement.dataset.motion = choice;
}

class DisplaySettings {
	theme = $state<ThemeChoice>('system');
	motion = $state<MotionChoice>('system');
	/** What the system asks for, so "System" can say what it currently means. */
	systemDark = $state(false);
	systemReduce = $state(false);
	/** Whether the left page menu is shown in full on wide screens, or as a row of icons. */
	sidebarOpen = $state(true);

	#started = false;

	/** Call once in the browser. Returns a function that removes the listeners. */
	start(): () => void {
		if (this.#started) return () => {};
		this.#started = true;
		this.theme = parseTheme(read(THEME_KEY));
		this.motion = parseMotion(read(MOTION_KEY));
		this.sidebarOpen = read(SIDEBAR_KEY) !== 'closed';

		const dark = matchMedia('(prefers-color-scheme: dark)');
		const reduce = matchMedia('(prefers-reduced-motion: reduce)');
		const sync = () => {
			this.systemDark = dark.matches;
			this.systemReduce = reduce.matches;
		};
		sync();
		dark.addEventListener('change', sync);
		reduce.addEventListener('change', sync);

		const onStorage = (event: StorageEvent) => {
			if (event.key === THEME_KEY || event.key === null) {
				this.theme = parseTheme(read(THEME_KEY));
				applyTheme(this.theme);
			}
			if (event.key === MOTION_KEY || event.key === null) {
				this.motion = parseMotion(read(MOTION_KEY));
				applyMotion(this.motion);
			}
		};
		addEventListener('storage', onStorage);

		return () => {
			dark.removeEventListener('change', sync);
			reduce.removeEventListener('change', sync);
			removeEventListener('storage', onStorage);
			this.#started = false;
		};
	}

	setTheme(choice: ThemeChoice): void {
		this.theme = choice;
		write(THEME_KEY, choice === 'system' ? null : choice);
		applyTheme(choice);
	}

	setMotion(choice: MotionChoice): void {
		this.motion = choice;
		write(MOTION_KEY, choice === 'system' ? null : choice);
		applyMotion(choice);
	}

	/** True when the page is dark, from the saved choice or the system setting. */
	get dark(): boolean {
		if (this.theme === 'system') return this.systemDark;
		return this.theme === 'dark';
	}

	toggleTheme(): void {
		this.setTheme(this.dark ? 'light' : 'dark');
	}

	toggleMotion(): void {
		this.setMotion(this.motionAllowed ? 'reduce' : 'full');
	}

	toggleSidebar(): void {
		this.sidebarOpen = !this.sidebarOpen;
		write(SIDEBAR_KEY, this.sidebarOpen ? null : 'closed');
		if (this.sidebarOpen) delete document.documentElement.dataset.sidebar;
		else document.documentElement.dataset.sidebar = 'closed';
	}

	/** True when movement is allowed after combining the saved choice and the system setting. */
	get motionAllowed(): boolean {
		if (this.motion === 'system') return !this.systemReduce;
		return this.motion === 'full';
	}
}

export const settings = new DisplaySettings();

/** Reads the motion setting straight from the page, for code that runs outside components. */
export function motionAllowed(): boolean {
	const chosen = document.documentElement.dataset.motion;
	if (chosen === 'full') return true;
	if (chosen === 'reduce') return false;
	return !matchMedia('(prefers-reduced-motion: reduce)').matches;
}
