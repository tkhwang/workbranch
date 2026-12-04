// Where an interactive dashboard is and which keys move it. Pure, so every
// move is tested without a DOM; Enter and Escape are read in Rust
// (src-tauri/src/screensaver/keys.rs), and only Escape's step back ends here.

/**
 * `timeline` on the overview shows the tasks as agent timelines instead of
 * rings; on the other views it is the overview they go back to.
 */
type Base = { readonly timeline?: true };

export type DashboardView =
	| ({ readonly kind: "overview" } & Base)
	/**
	 * One task, held by its key so a reorder never swaps it for another. The
	 * number keys stay those of the page it was opened from.
	 */
	| ({
			readonly kind: "detail";
			readonly key: string;
			readonly page: number;
	  } & Base)
	/** Every task, a page at a time. */
	| ({ readonly kind: "all"; readonly page: number } & Base);

export const OVERVIEW: DashboardView = { kind: "overview" };

/** The overview with the tasks as agent timelines. */
export const TIMELINES: DashboardView = { kind: "overview", timeline: true };

/** The overview a view goes back to. */
export function baseView(view: DashboardView): DashboardView {
	return view.timeline === true ? TIMELINES : OVERVIEW;
}

/** `timeline` from `view`, for a view opened from it. */
function base(view: DashboardView): Base {
	return view.timeline === true ? { timeline: true } : {};
}

/** Tasks on a page: one for each number key. */
export const PAGE_TASKS = 9;

/** The parts of a DOM KeyboardEvent the dashboard reads. */
export type KeyPress = {
	readonly code: string;
	readonly key: string;
	readonly metaKey: boolean;
	readonly altKey: boolean;
	readonly ctrlKey: boolean;
	readonly shiftKey: boolean;
	readonly repeat: boolean;
};

export type NavKey =
	| { readonly kind: "number"; readonly number: number }
	| { readonly kind: "all" }
	| { readonly kind: "timeline" }
	| { readonly kind: "page"; readonly step: 1 | -1 };

/**
 * The dashboard's key for a press. f and t by their characters first, for
 * layouts that have them elsewhere (Colemak's t is on the F key), then by the
 * physical key, since under a Korean input method the characters differ.
 */
export function navKey(press: KeyPress): NavKey | undefined {
	if (press.metaKey || press.altKey || press.ctrlKey || press.shiftKey)
		return undefined;
	const digit = /^(?:Digit|Numpad)([1-9])$/.exec(press.code)?.[1];
	if (digit !== undefined) return { kind: "number", number: Number(digit) };
	if (press.code === "ArrowRight") return { kind: "page", step: 1 };
	if (press.code === "ArrowLeft") return { kind: "page", step: -1 };
	const key = press.key.toLowerCase();
	if (key === "f") return { kind: "all" };
	if (key === "t") return { kind: "timeline" };
	if (press.code === "KeyF") return { kind: "all" };
	return press.code === "KeyT" ? { kind: "timeline" } : undefined;
}

/** How many pages hold this many tasks; one even for none. */
export function pageCount(tasks: number): number {
	return Math.max(1, Math.ceil(tasks / PAGE_TASKS));
}

/** The page whose numbers the number keys follow. */
export function viewPage(view: DashboardView): number {
	return view.kind === "overview" ? 0 : view.page;
}

/** The tasks of a page. */
export function pageTasks<T>(tasks: readonly T[], page: number): readonly T[] {
	return tasks.slice(page * PAGE_TASKS, (page + 1) * PAGE_TASKS);
}

/** The number key that opens the task at `index` on this page, if one does. */
export function taskNumber(index: number, page = 0): number | undefined {
	const place = index - page * PAGE_TASKS;
	return place >= 0 && place < PAGE_TASKS ? place + 1 : undefined;
}

/**
 * `view` with a task or a page that is no longer there left behind; the same
 * object when nothing about it changed.
 */
export function settleView(
	view: DashboardView,
	keys: readonly string[],
): DashboardView {
	if (view.kind === "overview") return view;
	if (view.kind === "detail" && !keys.includes(view.key)) return baseView(view);
	const page = Math.min(view.page, pageCount(keys.length) - 1);
	return page === view.page ? view : { ...view, page };
}

function toggleAll(
	view: DashboardView,
	keys: readonly string[],
): DashboardView {
	if (view.kind === "all") return baseView(view);
	const page =
		view.kind === "detail"
			? Math.floor(keys.indexOf(view.key) / PAGE_TASKS)
			: 0;
	return { kind: "all", page, ...base(view) };
}

function turnPage(
	view: DashboardView,
	step: 1 | -1,
	keys: readonly string[],
): DashboardView {
	if (view.kind !== "all") return view;
	const last = pageCount(keys.length) - 1;
	return {
		...view,
		page: Math.min(Math.max(view.page + step, 0), last),
	};
}

function pressNumber(
	view: DashboardView,
	number: number,
	keys: readonly string[],
): DashboardView {
	const page = viewPage(view);
	const target = pageTasks(keys, page)[number - 1];
	if (target === undefined) return view;
	return view.kind === "detail" && view.key === target
		? baseView(view)
		: { kind: "detail", key: target, page, ...base(view) };
}

// Rings and timelines trade places on the overview only; elsewhere t does
// nothing, so the same view comes back.
function toggleTimeline(view: DashboardView): DashboardView {
	if (view.kind !== "overview") return view;
	return view.timeline === true ? OVERVIEW : TIMELINES;
}

/** The view after a key; `keys` are the tasks in number order. */
export function pressKey(
	view: DashboardView,
	key: NavKey,
	keys: readonly string[],
): DashboardView {
	const settled = settleView(view, keys);
	switch (key.kind) {
		case "number":
			return pressNumber(settled, key.number, keys);
		case "all":
			return toggleAll(settled, keys);
		case "timeline":
			return toggleTimeline(settled);
		case "page":
			return turnPage(settled, key.step, keys);
	}
}

/** The view one step back, or undefined where only closing is left. */
export function stepBack(view: DashboardView): DashboardView | undefined {
	return view.kind === "overview" ? undefined : baseView(view);
}
