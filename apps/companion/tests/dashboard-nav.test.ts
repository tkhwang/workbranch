import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@tauri-apps/api/core", () => ({ invoke: vi.fn() }));
vi.mock("@tauri-apps/api/event", () => ({ listen: vi.fn() }));

import {
	type DashboardView,
	type KeyPress,
	type NavKey,
	navKey,
	OVERVIEW,
	pageCount,
	pressKey,
	settleView,
	stepBack,
	TIMELINES,
	taskNumber,
} from "../src/application/dashboardNav";
import {
	type CancellablePress,
	type DashboardNavDeps,
	startDashboardNav,
} from "../src/application/useDashboardNav";

function press(code: string, fields: Partial<KeyPress> = {}): KeyPress {
	return {
		code,
		key: "",
		metaKey: false,
		altKey: false,
		ctrlKey: false,
		shiftKey: false,
		repeat: false,
		...fields,
	};
}

const number = (n: number) => ({ kind: "number", number: n }) as const;
const ALL_KEY = { kind: "all" } as const;
const TIMELINE_KEY = { kind: "timeline" } as const;
const NEXT = { kind: "page", step: 1 } as const;
const PREVIOUS = { kind: "page", step: -1 } as const;
const detail = (key: string, page = 0): DashboardView => ({
	kind: "detail",
	key,
	page,
});
const all = (page: number): DashboardView => ({ kind: "all", page });
/** Task keys "1" to "n", in number order. */
const list = (n: number) => Array.from({ length: n }, (_, i) => `${i + 1}`);

describe("navKey", () => {
	it("reads both rows of digits, 1 to 9", () => {
		for (let n = 1; n <= 9; n += 1) {
			expect(navKey(press(`Digit${n}`))).toEqual(number(n));
			expect(navKey(press(`Numpad${n}`))).toEqual(number(n));
		}
	});

	it("reads f by its place, whatever the input method types", () => {
		// The Korean input method types ㄹ there.
		expect(navKey(press("KeyF", { key: "ㄹ" }))).toEqual(ALL_KEY);
		expect(navKey(press("KeyF", { key: "f" }))).toEqual(ALL_KEY);
		// Dvorak has f where QWERTY has y; caps lock types F.
		expect(navKey(press("KeyY", { key: "f" }))).toEqual(ALL_KEY);
		expect(navKey(press("KeyY", { key: "F" }))).toEqual(ALL_KEY);
		expect(navKey(press("KeyF", { key: "f", metaKey: true }))).toBeUndefined();
	});

	it("reads the arrows that turn pages", () => {
		expect(navKey(press("ArrowRight"))).toEqual(NEXT);
		expect(navKey(press("ArrowLeft"))).toEqual(PREVIOUS);
		expect(navKey(press("ArrowUp"))).toBeUndefined();
		expect(navKey(press("ArrowDown"))).toBeUndefined();
	});

	it("leaves every other key alone", () => {
		for (const code of ["Digit0", "Numpad0", "KeyA", "Space", "F1", "Tab"])
			expect(navKey(press(code))).toBeUndefined();
	});

	it("ignores a key with a modifier", () => {
		for (const modifier of ["metaKey", "altKey", "ctrlKey", "shiftKey"])
			expect(navKey(press("Digit1", { [modifier]: true }))).toBeUndefined();
	});
});

describe("taskNumber", () => {
	it("gives the first nine tasks a number and no other", () => {
		expect(taskNumber(0)).toBe(1);
		expect(taskNumber(8)).toBe(9);
		expect(taskNumber(9)).toBeUndefined();
		expect(taskNumber(-1)).toBeUndefined();
	});

	it("starts again at 1 on each page", () => {
		expect(taskNumber(9, 1)).toBe(1);
		expect(taskNumber(17, 1)).toBe(9);
		expect(taskNumber(18, 1)).toBeUndefined();
		expect(taskNumber(8, 1)).toBeUndefined();
	});
});

describe("pageCount", () => {
	it("puts nine tasks on a page, and has a page even for none", () => {
		expect([0, 1, 9, 10, 18, 19].map(pageCount)).toEqual([1, 1, 1, 2, 2, 3]);
	});
});

describe("pressKey", () => {
	const keys = ["a", "b", "c"];

	it("opens a task, changes to another, and goes back on the same number", () => {
		const first = pressKey(OVERVIEW, number(1), keys);
		expect(first).toEqual(detail("a"));
		const second = pressKey(first, number(2), keys);
		expect(second).toEqual(detail("b"));
		expect(pressKey(second, number(2), keys)).toEqual(OVERVIEW);
	});

	it("ignores a number no task has", () => {
		expect(pressKey(OVERVIEW, number(4), keys)).toEqual(OVERVIEW);
		expect(pressKey(detail("b"), number(4), keys)).toEqual(detail("b"));
		expect(pressKey(OVERVIEW, number(1), [])).toEqual(OVERVIEW);
	});

	it("stays on a task that moved, whose current number then goes back", () => {
		const moved = ["b", "c", "a"];
		expect(settleView(detail("a"), moved)).toEqual(detail("a"));
		expect(pressKey(detail("a"), number(1), moved)).toEqual(detail("b"));
		expect(pressKey(detail("a"), number(3), moved)).toEqual(OVERVIEW);
	});

	it("leaves a task that went away before it reads the key", () => {
		expect(settleView(detail("gone"), keys)).toEqual(OVERVIEW);
		expect(pressKey(detail("gone"), number(9), keys)).toEqual(OVERVIEW);
		expect(pressKey(detail("gone"), number(1), keys)).toEqual(detail("a"));
	});
});

describe("every task", () => {
	const keys = list(12);
	const pressing = (start: DashboardView, ...pressed: NavKey[]) =>
		pressed.reduce((view, key) => pressKey(view, key, keys), start);

	it("opens on f and goes back on f", () => {
		expect(pressing(OVERVIEW, ALL_KEY)).toEqual(all(0));
		expect(pressing(OVERVIEW, ALL_KEY, ALL_KEY)).toEqual(OVERVIEW);
		expect(pressing(OVERVIEW, ALL_KEY, NEXT, ALL_KEY)).toEqual(OVERVIEW);
	});

	it("turns pages and stops at the first and the last", () => {
		expect(pressing(all(0), NEXT)).toEqual(all(1));
		expect(pressing(all(1), NEXT)).toEqual(all(1));
		expect(pressing(all(1), PREVIOUS)).toEqual(all(0));
		expect(pressing(all(0), PREVIOUS)).toEqual(all(0));
	});

	it("numbers each page from 1, also in a task opened there", () => {
		const twelfth = pressing(OVERVIEW, ALL_KEY, NEXT, number(3));
		expect(twelfth).toEqual(detail("12", 1));
		expect(pressing(twelfth, number(1))).toEqual(detail("10", 1));
		expect(pressing(twelfth, number(3))).toEqual(OVERVIEW);
		expect(pressing(twelfth, number(4))).toEqual(detail("12", 1));
		expect(pressing(all(1), number(4))).toEqual(all(1));
	});

	it("opens from a task on the page that holds it", () => {
		expect(pressing(detail("12", 1), ALL_KEY)).toEqual(all(1));
		expect(pressing(detail("9", 0), ALL_KEY)).toEqual(all(0));
		// It moved to the second page while it was shown.
		expect(pressing(detail("11", 0), ALL_KEY)).toEqual(all(1));
	});

	it("turns no page outside it", () => {
		expect(pressing(OVERVIEW, NEXT)).toEqual(OVERVIEW);
		expect(pressing(detail("2"), NEXT)).toEqual(detail("2"));
	});

	it("falls back to the last page left when tasks go", () => {
		expect(settleView(all(2), list(12))).toEqual(all(1));
		expect(settleView(all(1), list(9))).toEqual(all(0));
		expect(settleView(all(1), [])).toEqual(all(0));
		expect(settleView(detail("3", 1), list(9))).toEqual(detail("3", 0));
		expect(pressKey(all(2), PREVIOUS, list(12))).toEqual(all(0));
	});

	it("keeps the same view while nothing about it changed", () => {
		for (const view of [OVERVIEW, all(1), detail("12", 1)])
			expect(settleView(view, keys)).toBe(view);
	});

	it("opens with no task at all", () => {
		expect(pressKey(OVERVIEW, ALL_KEY, [])).toEqual(all(0));
		expect(pressKey(all(0), number(1), [])).toEqual(all(0));
	});
});

describe("the timeline view (R5)", () => {
	const keys = list(12);
	const pressing = (view: DashboardView, ...presses: NavKey[]) =>
		presses.reduce((at, key) => pressKey(at, key, keys), view);

	it("reads t by its physical key and by its character", () => {
		expect(navKey(press("KeyT", { key: "ㅅ" }))).toEqual(TIMELINE_KEY);
		expect(navKey(press("KeyY", { key: "t" }))).toEqual(TIMELINE_KEY);
		expect(navKey(press("KeyT", { key: "t", ctrlKey: true }))).toBeUndefined();
	});

	it("follows the character over the physical key where both name a shortcut", () => {
		// Colemak types t on the F key and f on the E key.
		expect(navKey(press("KeyF", { key: "t" }))).toEqual(TIMELINE_KEY);
		expect(navKey(press("KeyE", { key: "f" }))).toEqual(ALL_KEY);
	});

	it("trades rings and timelines on the overview", () => {
		expect(pressing(OVERVIEW, TIMELINE_KEY)).toEqual(TIMELINES);
		expect(pressing(OVERVIEW, TIMELINE_KEY, TIMELINE_KEY)).toEqual(OVERVIEW);
	});

	it("does nothing on a task or on every task", () => {
		for (const view of [detail("1"), all(1), pressing(TIMELINES, number(2))])
			expect(pressKey(view, TIMELINE_KEY, keys)).toBe(view);
	});

	it("comes back to the timelines from a task, from every task, and when the task goes", () => {
		const opened = pressing(TIMELINES, number(2));
		expect(opened).toEqual({
			kind: "detail",
			key: "2",
			page: 0,
			timeline: true,
		});
		expect(stepBack(opened)).toEqual(TIMELINES);
		expect(pressing(opened, number(2))).toEqual(TIMELINES);
		expect(pressing(opened, number(5))).toEqual({
			kind: "detail",
			key: "5",
			page: 0,
			timeline: true,
		});
		expect(settleView(opened, ["1"])).toEqual(TIMELINES);
		const every = pressing(TIMELINES, ALL_KEY, NEXT);
		expect(every).toEqual({ kind: "all", page: 1, timeline: true });
		expect(stepBack(every)).toEqual(TIMELINES);
		expect(pressing(every, ALL_KEY)).toEqual(TIMELINES);
		expect(stepBack(pressing(every, number(3)))).toEqual(TIMELINES);
	});

	it("leaves nothing to step back to from the timelines", () => {
		expect(stepBack(TIMELINES)).toBeUndefined();
	});
});

describe("stepBack", () => {
	it("returns to the overview, where nothing is left to step back from", () => {
		expect(stepBack(detail("a"))).toEqual(OVERVIEW);
		expect(stepBack(detail("a", 1))).toEqual(OVERVIEW);
		expect(stepBack(all(1))).toEqual(OVERVIEW);
		expect(stepBack(OVERVIEW)).toBeUndefined();
	});
});

describe("startDashboardNav", () => {
	let view: DashboardView;
	let keys: string[];
	let keyDown: ((press: CancellablePress) => void) | undefined;
	let blur: (() => void) | undefined;
	let escapeKey: ((serial: number) => void) | undefined;
	let heard: string | undefined;
	let stopped: string[];
	const answerEscape = vi.fn();
	const close = vi.fn();

	const LABEL = "dashboard-interactive-0-1";

	const start = () => startDashboardNav(LABEL, deps);

	const deps: DashboardNavDeps = {
		getView: () => view,
		setView: (next) => {
			view = next;
		},
		getKeys: () => keys,
		onKeyDown: (callback) => {
			keyDown = callback;
			return () => stopped.push("keydown");
		},
		onBlur: (callback) => {
			blur = callback;
			return () => stopped.push("blur");
		},
		onEscape: async (label, callback) => {
			heard = label;
			escapeKey = callback;
			return () => stopped.push("escape");
		},
		answerEscape,
		close,
	};

	function type(code: string, fields: Partial<KeyPress> = {}) {
		const preventDefault = vi.fn();
		keyDown?.({ ...press(code, fields), preventDefault });
		return preventDefault;
	}

	beforeEach(() => {
		view = OVERVIEW;
		keys = ["a", "b"];
		keyDown = undefined;
		blur = undefined;
		escapeKey = undefined;
		heard = undefined;
		stopped = [];
		answerEscape.mockReset().mockResolvedValue(undefined);
		close.mockReset().mockResolvedValue(undefined);
	});

	it("listens to nothing without an interactive window", () => {
		expect(startDashboardNav(undefined, deps)).toBeUndefined();
		expect([keyDown, blur, escapeKey, heard]).toEqual([
			undefined,
			undefined,
			undefined,
			undefined,
		]);
	});

	it("hears Escape for its own window", () => {
		start();
		expect(heard).toBe(LABEL);
	});

	it("moves with the number keys and keeps them from WebKit", () => {
		start();
		expect(type("Digit2")).toHaveBeenCalledOnce();
		expect(view).toEqual(detail("b"));
		// No task 9, yet the key is the dashboard's own.
		expect(type("Digit9")).toHaveBeenCalledOnce();
		expect(view).toEqual(detail("b"));
	});

	it("moves once for a held key and not at all for others", () => {
		start();
		type("Digit1");
		type("Digit1", { repeat: true });
		expect(type("KeyA")).not.toHaveBeenCalled();
		expect(view).toEqual(detail("a"));
	});

	it("steps back for an Escape and answers with its serial", () => {
		start();
		type("Digit1");
		escapeKey?.(7);
		expect(view).toEqual(OVERVIEW);
		expect(answerEscape.mock.calls).toEqual([[7]]);
		expect(close).not.toHaveBeenCalled();
	});

	it("closes for an Escape on the overview", () => {
		start();
		escapeKey?.(8);
		expect(close).toHaveBeenCalledOnce();
		expect(answerEscape).not.toHaveBeenCalled();
	});

	it("closes for an Escape once the task shown has gone", () => {
		start();
		type("Digit1");
		keys = ["b"];
		escapeKey?.(9);
		expect(close).toHaveBeenCalledOnce();
		expect(answerEscape).not.toHaveBeenCalled();
	});

	it("survives Rust refusing the answer or the close", async () => {
		answerEscape.mockRejectedValue(new Error("gone"));
		close.mockRejectedValue(new Error("gone"));
		start();
		type("Digit1");
		escapeKey?.(1);
		escapeKey?.(2);
		await Promise.resolve();
		expect(view).toEqual(OVERVIEW);
	});

	it("returns to the overview when the window loses the keyboard", () => {
		start();
		type("Digit1");
		blur?.();
		expect(view).toEqual(OVERVIEW);
	});

	it("goes back to the rings, not the timelines, when the window loses the keyboard", () => {
		start();
		type("KeyT");
		expect(view).toEqual(TIMELINES);
		type("Digit1");
		escapeKey?.(3);
		expect(view).toEqual(TIMELINES);
		blur?.();
		expect(view).toEqual(OVERVIEW);
	});

	it("stops every listener", async () => {
		const stop = start();
		await Promise.resolve();
		await Promise.resolve();
		stop?.();
		expect(stopped.sort()).toEqual(["blur", "escape", "keydown"]);
	});

	it("stops an Escape listener that was still being set up", async () => {
		const stop = start();
		stop?.();
		escapeKey?.(1);
		await Promise.resolve();
		await Promise.resolve();
		expect(stopped.sort()).toEqual(["blur", "escape", "keydown"]);
		expect(close).not.toHaveBeenCalled();
	});
});
