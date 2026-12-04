// A task's last half hour as an agent timeline: time runs left to right
// with now at the right end, one line per agent session, a subagent's line
// forking from its parent's and joining it again, and under each line one
// row per tool group with its calls as bars. Positions are shares of the
// window from 0 to 1, so the view only maps them to lengths.
import type { AgentSession } from "../domain/model";
import { TOOL_GROUPS, type ToolGroup, toolGroup } from "./ring";
import type { MainTaskRow } from "./state";
import { type HistoryState, sessionIntervals } from "./taskHistory";

/** The timeline's window: the last half hour (COMP intent R2). */
export const TIMELINE_WINDOW_SECONDS = 30 * 60;
/** Calls at least this long carry how long they took and how they went. */
export const LONG_CALL_SECONDS = 30;
/** Tool rows a subagent keeps; the rest share the last one. */
export const SUBAGENT_TOOL_ROWS = 3;
/** Bars of one row closer than this (share of the window) become one. */
const MERGE_SHARE = 0.02;
/** The narrowest bar, so a short call still shows. */
export const MIN_BAR_SHARE = 0.004;
/** Groups too rare for a row of their own: drawn as marks on the agent line. */
const MARK_GROUPS: readonly ToolGroup[] = ["Todo", "Ask"];
/** A subagent is the line itself, so its launching call is not drawn. */
const LAUNCH_GROUP: ToolGroup = "Agent";

/** What an agent line shows: delegating is running while a subagent works. */
export type LineState = HistoryState | "delegating";

export type TimelineSpan = {
	readonly state: LineState;
	readonly from: number;
	readonly to: number;
};

/** A call as a tick on a folded or compact line. */
export type TimelineTick = {
	readonly at: number;
	readonly group: ToolGroup;
	readonly failed: boolean;
};

/** A Todo or Ask call, marked on the agent line. */
export type TimelineMark = {
	readonly at: number;
	readonly group: ToolGroup;
};

/** One or more calls of a tool group, drawn as one bar. */
export type TimelineBar = {
	readonly group: ToolGroup;
	readonly from: number;
	readonly to: number;
	readonly count: number;
	readonly failed: boolean;
	/** Still running: the bar reaches now. */
	readonly running: boolean;
	/** How long a long call took and how it went (`2m20s ✓`). */
	readonly label: string | undefined;
	/** File names the calls touched; empty unless work details are on. */
	readonly files: readonly string[];
};

/** A row under an agent line: one tool group, or the groups a subagent merged. */
export type TimelineToolRow = {
	readonly groups: readonly ToolGroup[];
	readonly bars: readonly TimelineBar[];
};

/** One agent session on its line. */
export type TimelineSegment = {
	readonly key: string;
	readonly agent: AgentSession["provider"];
	/** A subagent's name (`Explore 1`, `subagent 2`); undefined for a main session. */
	readonly name: string | undefined;
	readonly from: number;
	readonly to: number;
	/** Drawn out of its parent's line at `from`. */
	readonly fork: boolean;
	/** Drawn back into its parent's line at `to`. */
	readonly join: boolean;
	/** At the last join of subagents that ran together: how many returned of how many. */
	readonly joinLabel: string | undefined;
	readonly spans: readonly TimelineSpan[];
	readonly marks: readonly TimelineMark[];
	readonly ticks: readonly TimelineTick[];
	/** Its tool rows; drawn only while the segment is not folded. */
	readonly tools: readonly TimelineToolRow[];
	readonly state: AgentSession["state"];
	readonly confirmed: boolean;
	/** Epoch seconds it entered its state. */
	readonly since: number;
	readonly failed: boolean;
	readonly waitReason: AgentSession["reason"];
};

/** A line on screen: a main session, or the subagents that took turns on it. */
export type TimelineRow = {
	readonly key: string;
	readonly subagent: boolean;
	/** The row a subagent's line forks from. */
	readonly parent: string | undefined;
	/** Oldest first; the last is the row's current one. */
	readonly segments: readonly TimelineSegment[];
	/** Shown as ticks on the line instead of tool rows. */
	readonly folded: boolean;
	/** Replaces the segment names (`subagent ×3`). */
	readonly label: string | undefined;
};

export type AgentTimeline = {
	readonly rows: readonly TimelineRow[];
	/** Subagents left off the screen, counted on one `+n` line. */
	readonly hidden: number;
	/** Main sessions left off the screen, on the same line. */
	readonly hiddenMain: number;
};

/** The line that counts the agents left off: `+3 subagent`, or `+4 agent` once a main session is among them. */
export function moreLabel(timeline: AgentTimeline): string | undefined {
	const count = timeline.hidden + timeline.hiddenMain;
	if (count === 0) return undefined;
	return timeline.hiddenMain > 0 ? `+${count} agent` : `+${count} subagent`;
}

// A row left off the screen, added to the count it belongs to.
function hide(timeline: AgentTimeline, row: TimelineRow): AgentTimeline {
	return row.subagent
		? { ...timeline, hidden: timeline.hidden + row.segments.length }
		: { ...timeline, hiddenMain: timeline.hiddenMain + 1 };
}

type Window = {
	readonly from: number;
	readonly now: number;
};

const share = (at: number, window: Window): number =>
	Math.min(Math.max((at - window.from) / TIMELINE_WINDOW_SECONDS, 0), 1);

/** `45s`, `2m20s`, `1h05m`. */
export function formatDuration(seconds: number): string {
	const s = Math.max(0, Math.round(seconds));
	if (s < 60) return `${s}s`;
	if (s < 3600)
		return `${Math.floor(s / 60)}m${String(s % 60).padStart(2, "0")}s`;
	return `${Math.floor(s / 3600)}h${String(Math.floor((s % 3600) / 60)).padStart(2, "0")}m`;
}

function live(session: AgentSession): boolean {
	return (
		(session.state === "running" || session.state === "waiting") &&
		session.observation === "observed"
	);
}

// When the session first did anything we know of.
function firstSeen(session: AgentSession): number {
	return Math.min(
		session.transitions?.[0]?.at ?? session.stateChangedAt,
		session.calls?.[0]?.at ?? Number.POSITIVE_INFINITY,
		session.stateChangedAt,
	);
}

// When a subagent's line ends: now while it works, else its report, else
// its last event.
function lastSeen(session: AgentSession, now: number): number {
	if (live(session)) return now;
	const report = (session.turns ?? []).filter((turn) => turn.kind === "agent");
	return Math.min(report.at(-1)?.at ?? session.updatedAt, now);
}

function reported(session: AgentSession): boolean {
	return (
		!live(session) &&
		(session.turns ?? []).some((turn) => turn.kind === "agent")
	);
}

type Interval = { readonly start: number; readonly end: number };

// Overlapping intervals as one.
function union(intervals: readonly Interval[]): readonly Interval[] {
	const merged: Interval[] = [];
	for (const next of [...intervals].sort((a, b) => a.start - b.start)) {
		const last = merged.at(-1);
		if (last !== undefined && next.start <= last.end)
			merged[merged.length - 1] = {
				start: last.start,
				end: Math.max(last.end, next.end),
			};
		else merged.push(next);
	}
	return merged;
}

// `spans` with the parts that `holes` cover turned to `delegating`, for
// a running main line while its subagents work.
function delegate(
	spans: readonly TimelineSpan[],
	holes: readonly Interval[],
): readonly TimelineSpan[] {
	return spans.flatMap((span) => {
		if (span.state !== "running") return [span];
		const pieces: TimelineSpan[] = [];
		let cursor = span.from;
		for (const hole of union(holes)) {
			const start = Math.max(hole.start, cursor);
			const end = Math.min(hole.end, span.to);
			if (end <= start) continue;
			if (start > cursor)
				pieces.push({ state: "running", from: cursor, to: start });
			pieces.push({ state: "delegating", from: start, to: end });
			cursor = end;
		}
		if (cursor < span.to)
			pieces.push({ state: "running", from: cursor, to: span.to });
		return pieces;
	});
}

type Call = NonNullable<AgentSession["calls"]>[number];

// When each call ended, as the view draws it: its result's time, now for
// the newest unfinished call of a live session whose collector sends end
// times, else its start (a short bar).
function callEnds(
	session: AgentSession,
	now: number,
): readonly { readonly end: number; readonly open: boolean }[] {
	const calls = session.calls ?? [];
	const knowsEnds = calls.some((call) => call.endedAt !== undefined);
	const lastEndedStart = Math.max(
		...calls.filter((c) => c.endedAt !== undefined).map((c) => c.at),
		Number.NEGATIVE_INFINITY,
	);
	let open = -1;
	if (knowsEnds && live(session))
		calls.forEach((call, index) => {
			if (call.endedAt === undefined && call.at >= lastEndedStart) open = index;
		});
	return calls.map((call, index) =>
		index === open
			? { end: now, open: true }
			: {
					end: Math.min(Math.max(call.endedAt ?? call.at, call.at), now),
					open: false,
				},
	);
}

function callLabel(
	call: Call,
	end: number,
	running: boolean,
): string | undefined {
	const seconds = end - call.at;
	if (seconds < LONG_CALL_SECONDS) return undefined;
	const how = running
		? ""
		: call.failed === true
			? " ✕"
			: call.endedAt === undefined
				? ""
				: " ✓";
	return `${formatDuration(seconds)}${how}`;
}

function mergeBars(bars: readonly TimelineBar[]): readonly TimelineBar[] {
	const merged: TimelineBar[] = [];
	for (const bar of [...bars].sort((a, b) => a.from - b.from)) {
		const last = merged.at(-1);
		if (
			last !== undefined &&
			last.label === undefined &&
			bar.label === undefined &&
			bar.from - last.to < MERGE_SHARE
		) {
			merged[merged.length - 1] = {
				...last,
				to: Math.max(last.to, bar.to),
				count: last.count + bar.count,
				failed: last.failed || bar.failed,
				running: last.running || bar.running,
				files: [...new Set([...last.files, ...bar.files])],
			};
		} else merged.push(bar);
	}
	return merged;
}

function toolRows(
	bars: readonly TimelineBar[],
	cap: number,
): readonly TimelineToolRow[] {
	const counts = new Map<ToolGroup, number>();
	for (const bar of bars)
		counts.set(bar.group, (counts.get(bar.group) ?? 0) + bar.count);
	const groups = TOOL_GROUPS.filter((group) => counts.has(group));
	const rowOf = (members: readonly ToolGroup[]): TimelineToolRow => ({
		groups: members,
		bars: mergeBarsByGroup(bars.filter((bar) => members.includes(bar.group))),
	});
	if (groups.length <= cap) return groups.map((group) => rowOf([group]));
	const kept = [...groups]
		.sort((a, b) => (counts.get(b) ?? 0) - (counts.get(a) ?? 0))
		.slice(0, cap - 1);
	return [
		...groups.filter((g) => kept.includes(g)).map((g) => rowOf([g])),
		rowOf(groups.filter((g) => !kept.includes(g))),
	];
}

function mergeBarsByGroup(
	bars: readonly TimelineBar[],
): readonly TimelineBar[] {
	return TOOL_GROUPS.flatMap((group) =>
		mergeBars(bars.filter((bar) => bar.group === group)),
	).sort((a, b) => a.from - b.from);
}

type Draft = {
	readonly session: AgentSession;
	readonly key: string;
	readonly start: number;
	readonly end: number;
	readonly parent: string | undefined;
	readonly joined: boolean;
};

function segment(
	draft: Draft,
	name: string | undefined,
	holes: readonly Interval[],
	window: Window,
	details: boolean,
	subagent: boolean,
): TimelineSegment {
	const { session } = draft;
	const at = (time: number) => share(time, window);
	const spans = sessionIntervals(session, window.now)
		.map((interval) => ({
			state: interval.state as LineState,
			from: at(Math.max(interval.start, draft.start)),
			to: at(Math.min(interval.end, draft.end)),
		}))
		.filter((span) => span.to > span.from);
	const calls = session.calls ?? [];
	const ends = callEnds(session, window.now);
	const bars: TimelineBar[] = [];
	const marks: TimelineMark[] = [];
	const ticks: TimelineTick[] = [];
	calls.forEach((call, index) => {
		const end = ends[index]?.end ?? call.at;
		if (end < window.from || call.at > window.now) return;
		const group = toolGroup(call.tool);
		if (group === LAUNCH_GROUP) return;
		if (MARK_GROUPS.includes(group)) {
			marks.push({ at: at(call.at), group });
			return;
		}
		const failed = call.failed === true;
		const running = ends[index]?.open === true;
		const from = at(call.at);
		ticks.push({ at: from, group, failed });
		bars.push({
			group,
			from,
			to: Math.min(Math.max(at(end), from + MIN_BAR_SHARE), 1),
			count: 1,
			failed,
			running,
			label: callLabel(call, end, running),
			files: details ? (call.files ?? []) : [],
		});
	});
	return {
		key: draft.key,
		agent: session.provider,
		name,
		from: at(draft.start),
		to: at(draft.end),
		fork: draft.parent !== undefined,
		join: draft.parent !== undefined && draft.joined,
		joinLabel: undefined,
		spans:
			holes.length === 0
				? spans
				: delegate(
						spans,
						holes.map((h) => ({ start: at(h.start), end: at(h.end) })),
					),
		marks,
		ticks,
		tools: toolRows(bars, subagent ? SUBAGENT_TOOL_ROWS : TOOL_GROUPS.length),
		state: session.state,
		confirmed: session.observation === "observed",
		since: session.stateChangedAt,
		failed: session.state === "finished" && session.outcome === "error",
		waitReason: session.state === "waiting" ? session.reason : "",
	};
}

// `Explore`, or `Explore 1` and `Explore 2` when there are two; without a
// type, `subagent 1`, `subagent 2`.
function names(drafts: readonly Draft[]): ReadonlyMap<string, string> {
	const typeOf = (draft: Draft) => draft.session.agentType ?? "";
	const total = new Map<string, number>();
	for (const draft of drafts)
		total.set(typeOf(draft), (total.get(typeOf(draft)) ?? 0) + 1);
	const seen = new Map<string, number>();
	return new Map(
		drafts.map((draft) => {
			const type = typeOf(draft);
			const n = (seen.get(type) ?? 0) + 1;
			seen.set(type, n);
			const name =
				type === ""
					? `subagent ${n}`
					: (total.get(type) ?? 0) > 1
						? `${type} ${n}`
						: type;
			return [draft.key, name];
		}),
	);
}

// Subagents whose spans overlap ran together; the last of them to return
// carries how many returned.
function joinLabels(drafts: readonly Draft[]): ReadonlyMap<string, string> {
	const labels = new Map<string, string>();
	const sorted = [...drafts].sort((a, b) => a.start - b.start);
	let group: Draft[] = [];
	let reach = Number.NEGATIVE_INFINITY;
	const close = () => {
		const joined = group.filter((draft) => draft.joined);
		const last = [...joined].sort((a, b) => a.end - b.end).at(-1);
		if (last !== undefined)
			labels.set(last.key, `${joined.length}/${group.length}`);
	};
	for (const draft of sorted) {
		if (group.length > 0 && draft.start >= reach) {
			close();
			group = [];
		}
		group.push(draft);
		reach = Math.max(reach, draft.end);
	}
	if (group.length > 0) close();
	return labels;
}

// A subagent takes the first row whose last subagent has returned.
function slots(drafts: readonly Draft[]): readonly (readonly Draft[])[] {
	const rows: Draft[][] = [];
	for (const draft of [...drafts].sort((a, b) => a.start - b.start)) {
		const free = rows.find((row) => {
			const last = row.at(-1);
			return last?.joined === true && last.end <= draft.start;
		});
		if (free === undefined) rows.push([draft]);
		else free.push(draft);
	}
	return rows;
}

// Which session a subagent's parent is; never leaves this module, since
// the screen model carries no session ids.
const identity = (s: AgentSession, agentId = s.agentId) =>
	JSON.stringify([s.workspace, s.provider, s.sessionId, agentId]);

/**
 * The task's agent timeline, every row unfolded but a returned subagent's;
 * `fitTimeline` folds more to fit a screen. `now` is epoch seconds; file
 * names only with `details` (Settings › Show work details).
 */
export function buildAgentTimeline(
	row: MainTaskRow,
	now: number,
	details = false,
): AgentTimeline {
	const window: Window = { from: now - TIMELINE_WINDOW_SECONDS, now };
	// Keys are the session's place in the task, never its id.
	const keys = new Map(
		row.sessions.map((session, index) => [identity(session), `a${index}`]),
	);
	const drafts: Draft[] = row.sessions.flatMap((session, index) => {
		const key = `a${index}`;
		const parent =
			session.agentId === "" ? undefined : keys.get(identity(session, ""));
		const intervals = sessionIntervals(session, now);
		if (session.agentId === "") {
			const start = intervals[0]?.start ?? firstSeen(session);
			const end = intervals.at(-1)?.end ?? Math.min(session.updatedAt, now);
			if (
				end < window.from &&
				(session.calls ?? []).every((c) => c.at < window.from)
			)
				return [];
			return [
				{
					session,
					key,
					start,
					end: Math.max(end, start),
					parent,
					joined: false,
				},
			];
		}
		const start = firstSeen(session);
		const end = Math.max(lastSeen(session, now), start);
		if (end < window.from) return [];
		return [{ session, key, start, end, parent, joined: reported(session) }];
	});
	// A subagent whose parent drew no line stands on its own.
	const drawn = new Set(
		drafts.filter((d) => d.session.agentId === "").map((d) => d.key),
	);
	const placed = drafts.map((draft) =>
		draft.parent === undefined || drawn.has(draft.parent)
			? draft
			: { ...draft, parent: undefined },
	);
	const mainDrafts = placed.filter((draft) => draft.parent === undefined);
	const rows: TimelineRow[] = [];
	const orphanNames = names(
		mainDrafts.filter((draft) => draft.session.agentId !== ""),
	);
	for (const main of mainDrafts) {
		const children = placed.filter((draft) => draft.parent === main.key);
		const childNames = names([...children].sort((a, b) => a.start - b.start));
		const labels = joinLabels(children);
		const holes = children.map((child) => ({
			start: child.start,
			end: child.end,
		}));
		const orphan = main.session.agentId !== "";
		rows.push({
			key: main.key,
			subagent: orphan,
			parent: undefined,
			segments: [
				segment(
					main,
					orphan ? orphanNames.get(main.key) : undefined,
					orphan ? [] : holes,
					window,
					details,
					orphan,
				),
			],
			folded: orphan && main.joined,
			label: undefined,
		});
		for (const [index, slot] of slots(children).entries()) {
			const segments = slot.map((child) => ({
				...segment(child, childNames.get(child.key), [], window, details, true),
				joinLabel: labels.get(child.key),
			}));
			rows.push({
				key: `${main.key}#${index}`,
				subagent: true,
				parent: main.key,
				segments,
				folded: slot.at(-1)?.joined === true,
				label: undefined,
			});
		}
	}
	return { rows, hidden: 0, hiddenMain: 0 };
}

/** Screen rows a timeline row takes: its line, and its tool rows unless folded. */
export function rowHeight(row: TimelineRow): number {
	const current = row.segments.at(-1);
	return 1 + (row.folded || current === undefined ? 0 : current.tools.length);
}

/** Screen rows the whole timeline takes. */
export function timelineHeight(timeline: AgentTimeline): number {
	return (
		timeline.rows.reduce((sum, row) => sum + rowHeight(row), 0) +
		(timeline.hidden + timeline.hiddenMain > 0 ? 1 : 0)
	);
}

// The row's newest segment start, by which "oldest first" is decided.
const startOf = (row: TimelineRow) => row.segments.at(-1)?.from ?? 0;

function mergeMainTools(row: TimelineRow, keep: number): TimelineRow {
	const current = row.segments.at(-1);
	if (current === undefined || current.tools.length <= keep) return row;
	const bars = current.tools.flatMap((tool) => tool.bars);
	return {
		...row,
		segments: [
			...row.segments.slice(0, -1),
			{ ...current, tools: toolRows(bars, Math.max(keep, 1)) },
		],
	};
}

/**
 * The timeline folded to fit `capacity` screen rows (intent R17): running
 * subagents fold oldest first, then folded subagents merge, oldest first,
 * into one `+n subagent` line. Main lines stay unfolded; only when they
 * alone overflow do their least used tool groups share a row, and then the
 * last main lines give way.
 */
export function fitTimeline(
	timeline: AgentTimeline,
	capacity: number,
): AgentTimeline {
	let rows = [...timeline.rows];
	let counts: AgentTimeline = timeline;
	const height = () => timelineHeight({ ...counts, rows });
	const subagents = () =>
		rows.filter((row) => row.subagent).sort((a, b) => startOf(a) - startOf(b));
	for (const row of subagents()) {
		if (height() <= capacity) break;
		if (row.folded) continue;
		rows = rows.map((r) => (r === row ? { ...r, folded: true } : r));
	}
	for (const row of subagents()) {
		if (height() <= capacity) break;
		rows = rows.filter((r) => r !== row);
		counts = hide(counts, row);
	}
	while (height() > capacity) {
		const widest = rows
			.map((row, index) => ({ row, index, tools: rowHeight(row) - 1 }))
			.filter((entry) => entry.tools > 1)
			.sort((a, b) => b.tools - a.tools)[0];
		if (widest !== undefined) {
			rows[widest.index] = mergeMainTools(widest.row, widest.tools - 1);
			continue;
		}
		const unfolded = rows.findLastIndex(
			(row, index) => index > 0 && !row.folded && rowHeight(row) > 1,
		);
		const target = rows[unfolded];
		if (target !== undefined) {
			rows[unfolded] = { ...target, folded: true };
			continue;
		}
		const last = rows.at(-1);
		if (rows.length <= 1 || last === undefined) break;
		rows = rows.slice(0, -1);
		counts = hide(counts, last);
	}
	return { ...counts, rows };
}

/**
 * The timeline as the overview draws it, one line per agent with calls as
 * ticks; with `mergeSubagents`, each main line's subagents share one line
 * (`subagent ×3`).
 */
export function compactTimeline(
	timeline: AgentTimeline,
	mergeSubagents: boolean,
): AgentTimeline {
	const folded = timeline.rows.map((row) => ({ ...row, folded: true }));
	if (!mergeSubagents) return { ...timeline, rows: folded };
	const rows: TimelineRow[] = [];
	for (const row of folded) {
		if (row.parent === undefined) {
			rows.push(row);
			continue;
		}
		const index = rows.findIndex(
			(r) => r.parent === row.parent && r.label !== undefined,
		);
		const merged = rows[index];
		if (merged === undefined) {
			rows.push({ ...row, key: `${row.parent}#all`, label: "" });
			continue;
		}
		rows[index] = {
			...merged,
			segments: [...merged.segments, ...row.segments].sort(
				(a, b) => a.from - b.from,
			),
		};
	}
	return {
		rows: rows.map((row) =>
			row.label === undefined
				? row
				: { ...row, label: `subagent ×${row.segments.length}` },
		),
		hidden: timeline.hidden,
		hiddenMain: timeline.hiddenMain,
	};
}

/** Screen lines a task's head (its title and state) takes on the overview. */
export const TASK_HEAD_LINES = 2;

const EMPTY: AgentTimeline = { rows: [], hidden: 0, hiddenMain: 0 };

const subagentRows = (timeline: AgentTimeline) =>
	timeline.rows.filter((row) => row.subagent).length;

const overviewHeight = (timelines: readonly AgentTimeline[]) =>
	timelines.reduce(
		(sum, timeline) => sum + TASK_HEAD_LINES + timelineHeight(timeline),
		0,
	);

/**
 * The overview's timelines (intent R3, R4), in the tasks' order, folded to
 * one line per agent and fitted to `capacity` screen lines: while they do
 * not fit, the task with the most subagent lines merges them into one
 * (`subagent ×n`), each task once and only where that saves a line; should
 * that not be enough, the tallest task's last lines give way to a `+n` line.
 */
export function fitOverviewTimelines(
	timelines: readonly AgentTimeline[],
	capacity: number,
): readonly AgentTimeline[] {
	const fitted = timelines.map((timeline) => compactTimeline(timeline, false));
	const merged = timelines.map((timeline) => compactTimeline(timeline, true));
	const saves = (index: number) =>
		timelineHeight(fitted[index] ?? EMPTY) -
		timelineHeight(merged[index] ?? EMPTY);
	while (overviewHeight(fitted) > capacity) {
		const most = fitted.reduce<number | undefined>(
			(best, timeline, index) =>
				saves(index) > 0 &&
				(best === undefined ||
					subagentRows(timeline) > subagentRows(fitted[best] ?? timeline))
					? index
					: best,
			undefined,
		);
		const target = most === undefined ? undefined : merged[most];
		if (most === undefined || target === undefined) break;
		fitted[most] = target;
	}
	while (overviewHeight(fitted) > capacity) {
		const tallest = fitted.reduce<number | undefined>(
			(best, timeline, index) =>
				timeline.rows.length > 1 &&
				(best === undefined ||
					timelineHeight(timeline) > timelineHeight(fitted[best] ?? timeline))
					? index
					: best,
			undefined,
		);
		const timeline = tallest === undefined ? undefined : fitted[tallest];
		const last = timeline?.rows.at(-1);
		if (tallest === undefined || timeline === undefined || last === undefined)
			break;
		fitted[tallest] = hide(
			{ ...timeline, rows: timeline.rows.slice(0, -1) },
			last,
		);
	}
	return fitted;
}

/**
 * About how much of the track one character of bar text takes. The track
 * spans roughly half the screen, so this holds from a laptop up; a text it
 * underestimates is one character over, never on top of another bar.
 */
const CHAR_SHARE = 0.014;

export type PlacedText = {
	readonly text: string;
	readonly side: "inside" | "after" | "before";
};

// What each bar says, longest first: how long it took, how many calls, which
// file. File names are in the model only with work details on.
function texts(bar: TimelineBar): readonly string[] {
	const count = bar.count > 1 ? `×${bar.count}` : "";
	const files =
		bar.files.length > 0
			? `${bar.files[0]}${bar.files.length > 1 ? ` +${bar.files.length - 1}` : ""}`
			: "";
	return [
		[bar.label, count, files],
		[bar.label, count],
	]
		.map((parts) => parts.filter(Boolean).join(" · "))
		.filter((text, index, all) => text !== "" && all.indexOf(text) === index);
}

/**
 * Each bar's text inside it when the bar is wide enough, else after it
 * where the next bar leaves room, else before it where the previous leaves
 * room, shortened until it fits, else none: no text is drawn over another
 * bar or another text. A failed bar's text starts with ✕ unless its label
 * already says so.
 */
export function placeTexts(
	bars: readonly TimelineBar[],
): readonly (PlacedText | undefined)[] {
	let taken = 0;
	// Where the bars so far end: a bar of another group in the same row can
	// reach past a later, shorter one.
	let reach = 0;
	return bars.map((bar, index) => {
		const next = bars[index + 1]?.from ?? 1;
		const fits = (text: string) => (text.length + 1) * CHAR_SHARE;
		const covered = reach > bar.to;
		reach = Math.max(reach, bar.to);
		for (const said of texts(bar)) {
			const text = bar.failed && !said.includes("✕") ? `✕ ${said}` : said;
			if (bar.to - bar.from >= fits(text)) {
				taken = Math.max(taken, bar.to);
				return { text, side: "inside" };
			}
			if (!covered && bar.to + fits(text) <= next) {
				taken = bar.to + fits(text);
				return { text, side: "after" };
			}
			if (bar.from - fits(text) >= taken) {
				taken = Math.max(taken, bar.to);
				return { text, side: "before" };
			}
		}
		taken = Math.max(taken, bar.to);
		return undefined;
	});
}
