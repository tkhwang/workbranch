// Runs an interactive dashboard's keys through `dashboardNav`. Over the lock
// screen nothing is listened to, so no key ever changes what shows there.
import { useEffect, useRef, useState } from "react";
import {
	answerDashboardEscape,
	closeDashboard,
	onDashboardEscape,
} from "../infrastructure/tauriClient";
import {
	type DashboardView,
	type KeyPress,
	navKey,
	OVERVIEW,
	pressKey,
	settleView,
	stepBack,
} from "./dashboardNav";

/** A key press the page may keep from WebKit, which beeps at unused keys. */
export type CancellablePress = KeyPress & { preventDefault(): void };

export type DashboardNavDeps = {
	readonly getView: () => DashboardView;
	readonly setView: (view: DashboardView) => void;
	/** The tasks in number order. */
	readonly getKeys: () => readonly string[];
	/** Each listener returns how to stop it. */
	readonly onKeyDown: (
		callback: (press: CancellablePress) => void,
	) => () => void;
	readonly onBlur: (callback: () => void) => () => void;
	readonly onEscape: (
		label: string,
		callback: (serial: number) => void,
	) => Promise<() => void>;
	readonly answerEscape: (serial: number) => Promise<void>;
	readonly close: () => Promise<void>;
};

/**
 * Starts listening in the interactive window with this label and returns how
 * to stop; without a label, over the lock screen, listens to nothing.
 */
export function startDashboardNav(
	label: string | undefined,
	deps: DashboardNavDeps,
): (() => void) | undefined {
	if (label === undefined) return undefined;
	let stopped = false;
	let stopEscape: (() => void) | undefined;
	const stopKeys = deps.onKeyDown((press) => {
		const key = navKey(press);
		if (key === undefined) return;
		press.preventDefault();
		if (press.repeat) return;
		deps.setView(pressKey(deps.getView(), key, deps.getKeys()));
	});
	// Only the window with the keyboard leaves the overview of rings.
	const stopBlur = deps.onBlur(() => deps.setView(OVERVIEW));
	// Rust closes the dashboard when an answer does not come, so a call that
	// fails needs nothing more here.
	const ignore = () => undefined;
	deps
		.onEscape(label, (serial) => {
			if (stopped) return;
			const back = stepBack(settleView(deps.getView(), deps.getKeys()));
			if (back === undefined) {
				void deps.close().catch(ignore);
				return;
			}
			deps.setView(back);
			void deps.answerEscape(serial).catch(ignore);
		})
		.then((unlisten) => {
			if (stopped) unlisten();
			else stopEscape = unlisten;
		})
		.catch(ignore);
	return () => {
		stopped = true;
		stopKeys();
		stopBlur();
		stopEscape?.();
	};
}

/**
 * The view of the dashboard window with this label; always the overview
 * without one. `keys` are the tasks in number order.
 */
export function useDashboardNav(
	label: string | undefined,
	keys: readonly string[],
): DashboardView {
	const [view, setView] = useState(OVERVIEW);
	// Keys can come faster than renders, so the listeners read these.
	const latest = useRef({ view, keys });
	latest.current.keys = keys;
	useEffect(() => {
		return startDashboardNav(label, {
			getView: () => latest.current.view,
			setView: (next) => {
				latest.current.view = next;
				setView(next);
			},
			getKeys: () => latest.current.keys,
			onKeyDown: (callback) => {
				window.addEventListener("keydown", callback);
				return () => window.removeEventListener("keydown", callback);
			},
			onBlur: (callback) => {
				window.addEventListener("blur", callback);
				return () => window.removeEventListener("blur", callback);
			},
			onEscape: onDashboardEscape,
			answerEscape: answerDashboardEscape,
			close: closeDashboard,
		});
	}, [label]);
	const settled = settleView(view, keys);
	useEffect(() => {
		// A task that went away stays left behind when it comes back.
		if (settled === view) return;
		latest.current.view = settled;
		setView(settled);
	}, [settled, view]);
	return settled;
}
