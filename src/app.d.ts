// See https://svelte.dev/docs/kit/types#app.d.ts
// for information about these interfaces
declare global {
	namespace App {
		// interface Error {}
		// interface Locals {}
		// interface PageData {}
		// interface PageState {}
		// interface Platform {}
	}
}

export {};

// Newer HTML attributes that Svelte's element types do not list yet.
declare module 'svelte/elements' {
	// eslint-disable-next-line @typescript-eslint/no-unused-vars -- must match Svelte's declaration to merge
	interface HTMLAttributes<T> {
		interestfor?: string | undefined | null;
		focusgroup?: string | undefined | null;
		focusgroupstart?: boolean | undefined | null;
	}
}
