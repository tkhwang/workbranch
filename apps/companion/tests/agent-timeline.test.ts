import { describe, expect, it } from "vitest";
import {
	type AgentTimeline,
	buildAgentTimeline,
	compactTimeline,
	fitOverviewTimelines,
	fitTimeline,
	formatDuration,
	moreLabel,
	placeTexts,
	type TimelineBar,
	type TimelineRow,
	timelineHeight,
} from "../src/application/agentTimeline";
import type { MainTaskRow } from "../src/application/state";
import type { AgentSession } from "../src/domain/model";

const NOW = 1_000_000;
const MINUTE = 60;
// The window is the last half hour: a share of it is seconds / 1800.
const WINDOW = 30 * MINUTE;
const shareOf = (secondsAgo: number) => 1 - secondsAgo / WINDOW;

function session(fields: Partial<AgentSession> = {}): AgentSession {
	return {
		workspace: "/work/t",
		provider: "claude",
		sessionId: "s",
		agentId: "",
		turnId: "t",
		state: "running",
		observation: "observed",
		reason: "",
		prompt: "",
		activity: "",
		response: "",
		outcome: "",
		updatedAt: NOW,
		stateChangedAt: NOW - 20 * MINUTE,
		...fields,
	};
}

// A subagent of session `s` that worked from `from` until it reported at
// `to` (seconds ago), or still works when `to` is undefined.
function subagent(
	id: string,
	from: number,
	to: number | undefined,
	fields: Partial<AgentSession> = {},
): AgentSession {
	const done = to !== undefined;
	return session({
		agentId: id,
		state: done ? "finished" : "running",
		outcome: done ? "turn-ended" : "",
		stateChangedAt: NOW - (to ?? from),
		updatedAt: NOW - (to ?? 0),
		transitions: [
			{ state: "running", at: NOW - from },
			...(done ? [{ state: "finished" as const, at: NOW - to }] : []),
		],
		turns: done ? [{ kind: "agent", at: NOW - to }] : [],
		...fields,
	});
}

function task(sessions: readonly AgentSession[]): MainTaskRow {
	return {
		key: "task",
		project: "workbranch",
		root: "/work",
		task: { name: "t", path: "/work/t", notiCount: 0, repos: [], updatedAt: 1 },
		repos: [],
		role: "running",
		sessions,
		latestActivityAt: NOW,
	};
}

const main = session({
	transitions: [{ state: "running", at: NOW - 20 * MINUTE }],
});

function names(row: TimelineRow | undefined) {
	return row?.segments.map((segment) => segment.name);
}

describe("buildAgentTimeline", () => {
	it("forks three subagents that ran together from the main line and joins them with 3/3", () => {
		const timeline = buildAgentTimeline(
			task([
				main,
				subagent("a", 10 * MINUTE, 5 * MINUTE),
				subagent("b", 10 * MINUTE, 4 * MINUTE),
				subagent("c", 10 * MINUTE, 3 * MINUTE),
			]),
			NOW,
		);
		expect(timeline.rows).toHaveLength(4);
		const [lead, ...subs] = timeline.rows;
		expect(lead?.subagent).toBe(false);
		expect(subs.every((row) => row.subagent && row.parent === lead?.key)).toBe(
			true,
		);
		const segments = subs.flatMap((row) => row.segments);
		expect(segments.every((s) => s.fork && s.join)).toBe(true);
		expect(segments.map((s) => s.joinLabel)).toEqual([
			undefined,
			undefined,
			"3/3",
		]);
		expect(segments[2]?.to).toBeCloseTo(shareOf(3 * MINUTE));
		// Returned subagents fold to one line (R16).
		expect(subs.every((row) => row.folded)).toBe(true);
		// The main line waits on them, drawn as delegating, from fork to last join.
		const delegating = lead?.segments[0]?.spans.filter(
			(s) => s.state === "delegating",
		);
		expect(delegating).toHaveLength(1);
		expect(delegating?.[0]?.from).toBeCloseTo(shareOf(10 * MINUTE));
		expect(delegating?.[0]?.to).toBeCloseTo(shareOf(3 * MINUTE));
	});

	it("counts the subagents that returned while others still work", () => {
		const timeline = buildAgentTimeline(
			task([
				main,
				subagent("a", 6 * MINUTE, 2 * MINUTE),
				subagent("b", 5 * MINUTE, undefined),
			]),
			NOW,
		);
		const segments = timeline.rows.slice(1).flatMap((row) => row.segments);
		expect(segments.map((s) => s.joinLabel)).toEqual(["1/2", undefined]);
		expect(segments[1]?.to).toBe(1);
		expect(segments[1]?.join).toBe(false);
		expect(timeline.rows[2]?.folded).toBe(false);
	});

	it("draws other main sessions side by side without a fork (R8)", () => {
		const timeline = buildAgentTimeline(
			task([main, session({ provider: "codex", sessionId: "x" })]),
			NOW,
		);
		expect(timeline.rows.map((row) => row.segments[0]?.agent)).toEqual([
			"claude",
			"codex",
		]);
		expect(
			timeline.rows.every((row) => !row.subagent && !row.segments[0]?.fork),
		).toBe(true);
	});

	it("names subagents by type, numbering a repeated one, and numbers those without (R9)", () => {
		const typed = buildAgentTimeline(
			task([
				main,
				subagent("a", 9 * MINUTE, undefined, { agentType: "Explore" }),
				subagent("b", 8 * MINUTE, undefined, { agentType: "general-purpose" }),
				subagent("c", 7 * MINUTE, undefined, { agentType: "Explore" }),
			]),
			NOW,
		);
		expect(typed.rows.slice(1).flatMap(names)).toEqual([
			"Explore 1",
			"general-purpose",
			"Explore 2",
		]);
		const plain = buildAgentTimeline(
			task([
				main,
				subagent("a", 9 * MINUTE, undefined),
				subagent("b", 8 * MINUTE, undefined),
			]),
			NOW,
		);
		expect(plain.rows.slice(1).flatMap(names)).toEqual([
			"subagent 1",
			"subagent 2",
		]);
	});

	it("puts a subagent on the row of one that already returned (R10)", () => {
		const timeline = buildAgentTimeline(
			task([
				main,
				subagent("a", 12 * MINUTE, 9 * MINUTE),
				subagent("b", 6 * MINUTE, undefined),
			]),
			NOW,
		);
		expect(timeline.rows).toHaveLength(2);
		expect(names(timeline.rows[1])).toEqual(["subagent 1", "subagent 2"]);
		expect(timeline.rows[1]?.folded).toBe(false);
	});

	it("draws a subagent whose parent is gone as its own line, without a fork", () => {
		const timeline = buildAgentTimeline(
			task([subagent("a", 6 * MINUTE, undefined)]),
			NOW,
		);
		expect(timeline.rows).toHaveLength(1);
		expect(timeline.rows[0]?.segments[0]?.fork).toBe(false);
		expect(timeline.rows[0]?.segments[0]?.name).toBe("subagent 1");
	});

	it("keeps a subagent whose parent left the window, as its own line", () => {
		const gone = session({
			state: "finished",
			outcome: "turn-ended",
			stateChangedAt: NOW - 3 * 60 * MINUTE,
			updatedAt: NOW - 3 * 60 * MINUTE,
			transitions: [],
		});
		const timeline = buildAgentTimeline(
			task([{ ...gone, state: "idle" }, subagent("a", 6 * MINUTE, undefined)]),
			NOW,
		);
		expect(timeline.rows.map((row) => row.segments[0]?.name)).toEqual([
			"subagent 1",
		]);
		expect(timeline.rows[0]?.segments[0]?.fork).toBe(false);
	});

	it("never carries a session id", () => {
		const timeline = buildAgentTimeline(
			task([
				session({ sessionId: "secret-session" }),
				subagent("secret-agent", 6 * MINUTE, undefined, {
					sessionId: "secret-session",
				}),
			]),
			NOW,
		);
		const json = JSON.stringify(timeline);
		expect(json).not.toContain("secret-session");
		expect(json).not.toContain("secret-agent");
		expect(timeline.rows[1]?.parent).toBe(timeline.rows[0]?.key);
	});

	it("gives each used tool group a row in a fixed order, marks Todo and Ask, and leaves out Agent (R11, R14)", () => {
		const timeline = buildAgentTimeline(
			task([
				session({
					calls: [
						{ tool: "Read", at: NOW - 600 },
						{ tool: "Bash", at: NOW - 500 },
						{ tool: "TodoWrite", at: NOW - 400 },
						{ tool: "Agent", at: NOW - 300 },
						{ tool: "AskUserQuestion", at: NOW - 200 },
					],
				}),
			]),
			NOW,
		);
		const segment = timeline.rows[0]?.segments[0];
		expect(segment?.tools.map((tool) => tool.groups)).toEqual([
			["Bash"],
			["Read"],
		]);
		expect(segment?.marks.map((mark) => mark.group)).toEqual(["Todo", "Ask"]);
		expect(segment?.ticks.map((tick) => tick.group)).toEqual(["Read", "Bash"]);
	});

	it("joins calls close together into one bar with their count, and keeps a failure (R12)", () => {
		const reads = [0, 2, 4, 6, 8].map((s) => ({
			tool: "Read",
			at: NOW - 600 + s,
		}));
		const timeline = buildAgentTimeline(
			task([
				session({
					calls: [...reads, { tool: "Bash", at: NOW - 100, failed: true }],
				}),
			]),
			NOW,
		);
		const [bash, read] = timeline.rows[0]?.segments[0]?.tools ?? [];
		expect(read?.bars).toHaveLength(1);
		expect(read?.bars[0]?.count).toBe(5);
		expect(bash?.bars[0]?.failed).toBe(true);
	});

	it("draws a finished call at its real length, labelled from 30 seconds on (R13)", () => {
		const timeline = buildAgentTimeline(
			task([
				session({
					calls: [
						{ tool: "Bash", at: NOW - 300, endedAt: NOW - 160 },
						{ tool: "Read", at: NOW - 100, endedAt: NOW - 95 },
						{ tool: "Edit", at: NOW - 90, endedAt: NOW - 50, failed: true },
					],
				}),
			]),
			NOW,
		);
		const bars =
			timeline.rows[0]?.segments[0]?.tools.flatMap((tool) => tool.bars) ?? [];
		const bash = bars.find((bar) => bar.group === "Bash");
		expect(bash?.from).toBeCloseTo(shareOf(300));
		expect(bash?.to).toBeCloseTo(shareOf(160));
		expect(bash?.label).toBe("2m20s ✓");
		expect(bars.find((bar) => bar.group === "Read")?.label).toBeUndefined();
		expect(bars.find((bar) => bar.group === "Edit")?.label).toBe("40s ✕");
	});

	it("stretches a running call to now, and only the newest open one", () => {
		const timeline = buildAgentTimeline(
			task([
				session({
					calls: [
						{ tool: "Read", at: NOW - 400, endedAt: NOW - 399 },
						{ tool: "Bash", at: NOW - 140 },
					],
				}),
			]),
			NOW,
		);
		const bash = timeline.rows[0]?.segments[0]?.tools[0]?.bars[0];
		expect(bash?.to).toBe(1);
		expect(bash?.running).toBe(true);
		expect(bash?.label).toBe("2m20s");
	});

	it("does not call a point call running because it started this second", () => {
		const timeline = buildAgentTimeline(
			task([session({ calls: [{ tool: "Bash", at: NOW }] })]),
			NOW,
		);
		expect(timeline.rows[0]?.segments[0]?.tools[0]?.bars[0]?.running).toBe(
			false,
		);
	});

	it("draws calls from a collector without end times at their start, never to now", () => {
		const timeline = buildAgentTimeline(
			task([session({ calls: [{ tool: "Bash", at: NOW - 140 }] })]),
			NOW,
		);
		const bash = timeline.rows[0]?.segments[0]?.tools[0]?.bars[0];
		expect(bash?.running).toBe(false);
		expect(bash?.to).toBeCloseTo(shareOf(140) + 0.004);
		expect(bash?.label).toBeUndefined();
	});

	it("keeps the last half hour only and clips what crosses its start (R2)", () => {
		const timeline = buildAgentTimeline(
			task([
				session({
					calls: [
						{ tool: "Read", at: NOW - 40 * MINUTE, endedAt: NOW - 31 * MINUTE },
						{ tool: "Bash", at: NOW - 35 * MINUTE, endedAt: NOW - 25 * MINUTE },
						{ tool: "Edit", at: NOW + 30 },
					],
				}),
			]),
			NOW,
		);
		const bars =
			timeline.rows[0]?.segments[0]?.tools.flatMap((tool) => tool.bars) ?? [];
		expect(bars.map((bar) => bar.group)).toEqual(["Bash"]);
		expect(bars[0]?.from).toBe(0);
	});

	it("carries file names only with work details on (R18)", () => {
		const calls = [{ tool: "Edit", files: ["store.rs"], at: NOW - 60 }];
		const hidden = buildAgentTimeline(task([session({ calls })]), NOW);
		const shown = buildAgentTimeline(task([session({ calls })]), NOW, true);
		expect(hidden.rows[0]?.segments[0]?.tools[0]?.bars[0]?.files).toEqual([]);
		expect(shown.rows[0]?.segments[0]?.tools[0]?.bars[0]?.files).toEqual([
			"store.rs",
		]);
	});

	it("keeps three tool rows for a subagent: its two most used groups and the rest (R15)", () => {
		const calls = [
			...[1, 2, 3].map((n) => ({ tool: "Read", at: NOW - 600 + n * 60 })),
			...[1, 2].map((n) => ({ tool: "Grep", at: NOW - 500 + n * 60 })),
			{ tool: "Bash", at: NOW - 300 },
			{ tool: "WebFetch", at: NOW - 200 },
			{ tool: "Edit", at: NOW - 100 },
		];
		const timeline = buildAgentTimeline(
			task([main, subagent("a", 11 * MINUTE, undefined, { calls })]),
			NOW,
		);
		expect(
			timeline.rows[1]?.segments[0]?.tools.map((tool) => tool.groups),
		).toEqual([["Read"], ["Search"], ["Bash", "Edit", "Web"]]);
	});
});

describe("fitTimeline", () => {
	const busy = (n: number, running: boolean) =>
		buildAgentTimeline(
			task([
				session({
					transitions: [{ state: "running", at: NOW - 25 * MINUTE }],
					calls: ["Read", "Bash", "Edit", "Grep", "WebFetch", "mcp__x"].map(
						(tool, i) => ({
							tool,
							at: NOW - 1000 + i * 100,
						}),
					),
				}),
				...Array.from({ length: n }, (_, i) =>
					subagent(
						`a${i}`,
						20 * MINUTE - i * 30,
						running ? undefined : MINUTE,
						{
							calls: ["Read", "Bash", "Grep"].map((tool, k) => ({
								tool,
								at: NOW - 15 * MINUTE + i * 10 + k * 100,
							})),
						},
					),
				),
			]),
			NOW,
		);

	it("folds running subagents oldest first, then merges folded ones into +n (R17)", () => {
		// Main: 1 line + 6 tool rows. Each running subagent: 1 + 3.
		const timeline = busy(3, true);
		expect(timelineHeight(timeline)).toBe(7 + 3 * 4);
		const folded = fitTimeline(timeline, 13);
		expect(
			folded.rows.filter((row) => row.subagent).map((row) => row.folded),
		).toEqual([true, true, false]);
		expect(timelineHeight(folded)).toBe(13);
		const merged = fitTimeline(timeline, 9);
		expect(merged.hidden).toBe(2);
		expect(merged.rows[0]?.folded).toBe(false);
		expect(timelineHeight(merged)).toBeLessThanOrEqual(9);
	});

	it("never overflows, and keeps the main line and its tools first", () => {
		for (let n = 0; n <= 20; n += 1)
			for (const running of [true, false])
				for (const capacity of [3, 8, 16]) {
					const fitted = fitTimeline(busy(n, running), capacity);
					expect(timelineHeight(fitted)).toBeLessThanOrEqual(capacity);
					expect(fitted.rows[0]?.subagent).toBe(false);
					expect(fitted.rows[0]?.folded).toBe(false);
				}
	});

	it("counts every subagent of a hidden line, not the line (R17)", () => {
		// Six subagents one after another share one line, a seventh that
		// overlaps them all takes another; ten main sessions with no calls and
		// the +n line leave room for neither.
		const timeline = buildAgentTimeline(
			task([
				...Array.from({ length: 10 }, (_, i) =>
					session({ sessionId: i === 0 ? "s" : `m${i}` }),
				),
				...Array.from({ length: 6 }, (_, i) =>
					subagent(`a${i}`, (20 - 3 * i) * MINUTE, (19 - 3 * i) * MINUTE),
				),
				subagent("b", 21 * MINUTE, undefined),
			]),
			NOW,
		);
		expect(timeline.rows.filter((row) => row.subagent)).toHaveLength(2);
		const fitted = fitTimeline(timeline, 11);
		expect(fitted.rows.filter((row) => row.subagent)).toHaveLength(0);
		expect(fitted.hidden).toBe(7);
		expect(moreLabel(fitted)).toBe("+7 subagent");
	});

	it("does not call hidden main sessions subagents", () => {
		const timeline = buildAgentTimeline(
			task(
				Array.from({ length: 18 }, (_, i) => session({ sessionId: `m${i}` })),
			),
			NOW,
		);
		const fitted = fitTimeline(timeline, 16);
		expect(fitted.rows).toHaveLength(15);
		expect(fitted.hidden).toBe(0);
		expect(fitted.hiddenMain).toBe(3);
		expect(moreLabel(fitted)).toBe("+3 agent");
	});

	it("leaves a timeline that fits as it is", () => {
		const timeline = busy(1, true);
		expect(fitTimeline(timeline, 50)).toEqual(timeline);
	});
});

describe("compactTimeline", () => {
	it("folds every line, and merges a main line's subagents into one when asked (R3, R4)", () => {
		const timeline: AgentTimeline = buildAgentTimeline(
			task([
				main,
				subagent("a", 10 * MINUTE, undefined),
				subagent("b", 9 * MINUTE, undefined),
			]),
			NOW,
		);
		const compact = compactTimeline(timeline, false);
		expect(compact.rows).toHaveLength(3);
		expect(compact.rows.every((row) => row.folded)).toBe(true);
		const merged = compactTimeline(timeline, true);
		expect(merged.rows.map((row) => row.label)).toEqual([
			undefined,
			"subagent ×2",
		]);
		expect(merged.rows[1]?.segments).toHaveLength(2);
	});
});

describe("fitOverviewTimelines", () => {
	const withSubagents = (n: number, started = 20) =>
		buildAgentTimeline(
			task([
				session({ stateChangedAt: NOW - started * MINUTE }),
				...Array.from({ length: n }, (_, i) =>
					subagent(`a${i}`, (20 - i) * MINUTE, undefined),
				),
			]),
			NOW,
		);
	const height = (timelines: readonly AgentTimeline[]) =>
		// A task's head is two lines tall.
		timelines.reduce((sum, t) => sum + 2 + timelineHeight(t), 0);

	it("keeps every agent on its own line when the tasks fit (R3)", () => {
		const fitted = fitOverviewTimelines(
			[withSubagents(2), withSubagents(1)],
			30,
		);
		expect(fitted.map((t) => t.rows.length)).toEqual([3, 2]);
		expect(fitted.flatMap((t) => t.rows).every((row) => row.folded)).toBe(true);
	});

	it("merges the subagents of the task with the most first, and only as far as needed (R4)", () => {
		const fitted = fitOverviewTimelines(
			[withSubagents(2), withSubagents(5), withSubagents(3)],
			// Heads 3 × 2 + lines 3 + 6 + 4 = 19; merging the 5 leaves 15.
			15,
		);
		expect(fitted.map((t) => t.rows.map((row) => row.label))).toEqual([
			[undefined, undefined, undefined],
			[undefined, "subagent ×5"],
			[undefined, undefined, undefined, undefined],
		]);
		expect(height(fitted)).toBe(15);
	});

	it("fits six tasks with many subagents, in their order, on any screen (R4)", () => {
		// Each task's main line starts at its own minute, which tells them apart.
		const timelines = [3, 12, 0, 7, 20, 1].map((n, i) =>
			withSubagents(n, 21 + i),
		);
		const starts = (all: readonly AgentTimeline[]) =>
			all.map((t) => t.rows[0]?.segments[0]?.from);
		expect(new Set(starts(timelines)).size).toBe(6);
		// A task needs at least its head, its main line and one merged line.
		for (const capacity of [24, 30, 40]) {
			const fitted = fitOverviewTimelines(timelines, capacity);
			expect(height(fitted)).toBeLessThanOrEqual(capacity);
			expect(starts(fitted)).toEqual(starts(timelines));
		}
	});

	it("ends when merging would not save a line, and trims instead", () => {
		// Subagents whose main session is not on screen have nothing to merge into.
		const orphans = buildAgentTimeline(
			task(
				Array.from({ length: 28 }, (_, i) =>
					subagent(`o${i}`, 20 * MINUTE, undefined, { sessionId: "gone" }),
				),
			),
			NOW,
		);
		const [fitted] = fitOverviewTimelines([orphans], 20);
		expect(height(fitted ? [fitted] : [])).toBe(20);
		expect(fitted?.hidden).toBe(11);
	});

	it("gives the tallest task's last lines way to a +n line when main lines alone overflow", () => {
		const many = buildAgentTimeline(
			task(
				Array.from({ length: 6 }, (_, i) =>
					session({
						sessionId: `m${i}`,
						stateChangedAt: NOW - (i + 1) * MINUTE,
					}),
				),
			),
			NOW,
		);
		// Head 2 + two lines + the +4 line.
		const [fitted] = fitOverviewTimelines([many], 5);
		expect(fitted?.rows).toHaveLength(2);
		expect(fitted?.hiddenMain).toBe(4);
		expect(fitted ? moreLabel(fitted) : undefined).toBe("+4 agent");
	});
});

describe("formatDuration", () => {
	it("reads seconds, minutes and hours", () => {
		expect([45, 140, 3900].map(formatDuration)).toEqual([
			"45s",
			"2m20s",
			"1h05m",
		]);
	});
});

describe("placeTexts", () => {
	const bar = (
		from: number,
		to: number,
		fields: Partial<TimelineBar> = {},
	): TimelineBar => ({
		group: "Edit",
		from,
		to,
		count: 1,
		failed: false,
		running: false,
		label: undefined,
		files: [],
		...fields,
	});

	it("puts a bar's text after it, before it when the next bar is close, and leaves it out when neither fits", () => {
		const placed = placeTexts([
			bar(0.1, 0.12, { count: 3 }),
			bar(0.5, 0.52, { count: 2, files: ["store.rs"] }),
			bar(0.53, 0.55, { count: 4 }),
			bar(0.56, 0.57, { count: 5 }),
			bar(0.9, 0.99, { label: "2m20s" }),
		]);
		expect(placed.map((p) => p && [p.side, p.text])).toEqual([
			["after", "×3"],
			["before", "×2 · store.rs"],
			undefined,
			["after", "×5"],
			["inside", "2m20s"],
		]);
	});

	it("puts no text after a bar that a longer, earlier bar still covers", () => {
		const [, short] = placeTexts([
			bar(0.1, 0.5, { group: "Bash", label: "12m00s" }),
			bar(0.2, 0.21, { count: 3 }),
		]);
		expect(short?.side).not.toBe("after");
	});

	it("marks a failed bar's text with ✕ once", () => {
		const [failed, long] = placeTexts([
			bar(0.1, 0.11, { count: 2, failed: true }),
			bar(0.5, 0.51, { failed: true, label: "40s ✕" }),
		]);
		expect(failed?.text).toBe("✕ ×2");
		expect(long?.text).toBe("40s ✕");
	});

	it("drops the file names before it drops the count", () => {
		const [only] = placeTexts([
			bar(0.0, 0.01, { count: 2, files: ["a-very-long-file-name.tsx"] }),
			bar(0.12, 0.13),
		]);
		expect(only).toEqual({ side: "after", text: "×2" });
	});
});
