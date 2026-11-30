import { describe, expect, it } from "vitest";
import type { MainTaskRow } from "../src/application/state";
import {
	mergeIntervals,
	plainReply,
	recentMessages,
	scrubMessage,
	sessionIntervals,
	turnEnds,
} from "../src/application/taskHistory";
import type { AgentSession, Repo } from "../src/domain/model";

const NOW = 10_000;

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
		stateChangedAt: 1_000,
		...fields,
	};
}

function row(sessions: readonly AgentSession[], name = "t"): MainTaskRow {
	return {
		key: `/work:${name}`,
		root: "/work",
		project: "workbranch",
		task: {
			name,
			path: `/work/${name}`,
			notiCount: 0,
			repos: [],
			updatedAt: 1,
		},
		repos: [],
		role: sessions[0]?.state ?? "unknown",
		sessions,
		latestActivityAt: 1,
	} as MainTaskRow;
}

describe("sessionIntervals", () => {
	it("draws each logged change until the next one, the last until now", () => {
		const s = session({
			state: "finished",
			transitions: [
				{ state: "running", at: 1_000 },
				{ state: "waiting", at: 2_000 },
				{ state: "running", at: 2_600 },
				{ state: "finished", at: 4_000, outcome: "turn-ended" },
			],
		});
		expect(sessionIntervals(s, NOW)).toEqual([
			{ state: "running", start: 1_000, end: 2_000, outcome: "" },
			{ state: "waiting", start: 2_000, end: 2_600, outcome: "" },
			{ state: "running", start: 2_600, end: 4_000, outcome: "" },
			{ state: "finished", start: 4_000, end: NOW, outcome: "turn-ended" },
		]);
	});

	it("without a log, draws the current state from when it was entered", () => {
		expect(
			sessionIntervals(
				session({ state: "finished", stateChangedAt: 5_000, outcome: "error" }),
				NOW,
			),
		).toEqual([
			{ state: "finished", start: 5_000, end: NOW, outcome: "error" },
		]);
	});

	it("stops a stale session at its last event and skips idle spans", () => {
		const s = session({
			observation: "stale",
			updatedAt: 3_000,
			transitions: [
				{ state: "idle", at: 500 },
				{ state: "running", at: 1_000 },
			],
		});
		expect(sessionIntervals(s, NOW)).toEqual([
			{ state: "running", start: 1_000, end: 3_000, outcome: "" },
		]);
	});
});

describe("mergeIntervals", () => {
	it("lets waiting beat running beat finished where sessions overlap", () => {
		const merged = mergeIntervals(
			[
				{ state: "finished", start: 0, end: 100 },
				{ state: "running", start: 20, end: 80 },
				{ state: "waiting", start: 40, end: 50 },
			],
			0,
			100,
		);
		expect(merged).toEqual([
			{ state: "finished", start: 0, end: 20 },
			{ state: "running", start: 20, end: 40 },
			{ state: "waiting", start: 40, end: 50 },
			{ state: "running", start: 50, end: 80 },
			{ state: "finished", start: 80, end: 100 },
		]);
	});

	it("clips to the window, joins touching spans and leaves gaps empty", () => {
		const merged = mergeIntervals(
			[
				{ state: "running", start: -50, end: 10 },
				{ state: "running", start: 10, end: 30 },
				{ state: "running", start: 60, end: 200 },
			],
			0,
			100,
		);
		expect(merged).toEqual([
			{ state: "running", start: 0, end: 30 },
			{ state: "running", start: 60, end: 100 },
		]);
	});
});

describe("turnEnds", () => {
	const flowThenDone = [
		{ state: "running", start: 0, end: 40 },
		{ state: "finished", start: 40, end: 100 },
	] as const;

	it("marks where the flow gives way to finished", () => {
		expect(
			turnEnds(flowThenDone, [
				{ state: "finished", start: 40, end: 100, outcome: "turn-ended" },
			]),
		).toEqual([{ at: 40, error: false }]);
	});

	it("marks a failed turn as an error, an interrupted one as a plain end", () => {
		expect(
			turnEnds(flowThenDone, [
				{ state: "finished", start: 40, end: 100, outcome: "error" },
			]),
		).toEqual([{ at: 40, error: true }]);
		expect(
			turnEnds(flowThenDone, [
				{ state: "finished", start: 40, end: 100, outcome: "interrupted" },
			]),
		).toEqual([{ at: 40, error: false }]);
	});

	it("does not mark finished that follows a gap or opens the window", () => {
		expect(
			turnEnds(
				[
					{ state: "finished", start: 0, end: 20 },
					{ state: "running", start: 30, end: 50 },
					{ state: "finished", start: 60, end: 100 },
				],
				[],
			),
		).toEqual([]);
	});
});

describe("unconfirmed sessions", () => {
	it("does not draw an uncertain session's current state", () => {
		const uncertain = session({
			observation: "uncertain",
			state: "waiting",
			transitions: [
				{ state: "running", at: 1_000 },
				{ state: "waiting", at: 8_000 },
			],
		});
		expect(sessionIntervals(uncertain, NOW)).toEqual([
			{ state: "running", start: 1_000, end: 8_000, outcome: "" },
		]);
		expect(
			sessionIntervals(session({ observation: "uncertain" }), NOW),
		).toEqual([]);
	});
});

describe("turn outcomes", () => {
	it("crosses out only a failed turn, not a tool that failed along the way", () => {
		const segments = [
			{ state: "running", start: 0, end: 40 },
			{ state: "finished", start: 40, end: 100 },
		] as const;
		expect(
			turnEnds(segments, [
				{ state: "finished", start: 40, end: 100, outcome: "tool-error" },
			]),
		).toEqual([{ at: 40, error: false }]);
	});
});

describe("plainReply", () => {
	it("drops Markdown marks and keeps the words", () => {
		expect(plainReply("## Done **fixed** `a.ts`, see [docs](x.md)")).toBe(
			"Done fixed a.ts, see docs",
		);
		expect(plainReply("| A | B | |---|---| | 1 | **2** | end **cl…")).toBe(
			"· A · B · 1 · 2 · end cl…",
		);
		expect(plainReply("a || b, 2 ** 3, __init__")).toBe(
			"a || b, 2 ** 3, __init__",
		);
	});

	it("drops images, single emphasis and a leading list or quote mark", () => {
		expect(plainReply("- [x] see ![the chart](a.png), *now* (*really*).")).toBe(
			"see the chart, now (really).",
		);
		expect(plainReply("> quoted *words here*")).toBe("quoted words here");
	});

	it("keeps operators, globs, identifiers and code", () => {
		for (const text of [
			"2 * 3 * 4",
			"a > b - c",
			"*.ts,*.js and src/*",
			"_private_ and snake_case",
		])
			expect(plainReply(text)).toBe(text);
		expect(plainReply("pass `**kwargs` or `a|b` to `*fn*`")).toBe(
			"pass **kwargs or a|b to *fn*",
		);
	});

	it("keeps the code of a fence, without its marks and language", () => {
		expect(
			plainReply(
				'**Set** it: ```js const label = "**ready**"; ``` then *run*.',
			),
		).toBe('Set it: const label = "**ready**"; then run.');
		expect(plainReply("```**kwargs``` and ``` a | `b` ``` end")).toBe(
			"**kwargs and a | `b` end",
		);
		// The closing fence was clipped away.
		expect(plainReply("see ```py f(**kw) # *no…")).toBe("see f(**kw) # *no…");
		expect(plainReply("``` password ```")).toBe("[sensitive content omitted]");
	});

	it("withholds a credential that only dropping marks puts together", () => {
		expect(plainReply("pass**word** is x")).toBe("[sensitive content omitted]");
	});
});

describe("recentMessages", () => {
	function repo(name: string, recentCommits: Repo["recentCommits"]): Repo {
		return {
			name,
			branch: "feat/x",
			dirty: false,
			activityAvailable: true,
			ahead: recentCommits.length,
			behind: 0,
			changedFiles: 0,
			lastCommitSubject: recentCommits[0]?.subject ?? "",
			lastCommitAt: recentCommits[0]?.at ?? 0,
			recentCommits,
		};
	}

	function withRepos(base: MainTaskRow, repos: readonly Repo[]): MainTaskRow {
		return { ...base, repos };
	}

	it("merges every session's requests and replies with the commits, newest first", () => {
		const r = withRepos(
			row([
				session({
					messages: [
						{ kind: "prompt", text: "add the chart", at: 100 },
						{ kind: "response", text: "Chart added.", at: 400 },
					],
				}),
				session({
					sessionId: "sub",
					messages: [{ kind: "prompt", text: "check the axis", at: 300 }],
				}),
			]),
			[repo("app", [{ subject: "feat: chart", at: 350 }])],
		);
		expect(recentMessages(r)).toEqual([
			{ kind: "response", text: "Chart added.", at: 400, agent: "claude" },
			{ kind: "commit", text: "feat: chart", at: 350 },
			{ kind: "prompt", text: "check the axis", at: 300 },
		]);
	});

	it("lists a commit made in several repos once and skips empty text", () => {
		const commit = { subject: "chore: bump", at: 50 };
		const r = withRepos(
			row([session({ messages: [{ kind: "prompt", text: "", at: 60 }] })]),
			[repo("app", [commit]), repo("api", [commit])],
		);
		expect(recentMessages(r)).toEqual([
			{ kind: "commit", text: "chore: bump", at: 50 },
		]);
	});

	it("keeps the same reply from two sessions, each with its own agent", () => {
		const done = { kind: "response" as const, text: "Done.", at: 400 };
		const messages = recentMessages(
			row([
				session({ messages: [done] }),
				session({ sessionId: "sub", provider: "codex", messages: [done] }),
			]),
		);
		expect(messages).toHaveLength(2);
		expect(messages.map((message) => message.agent)).toEqual([
			"claude",
			"codex",
		]);
	});

	it("is empty when nothing was asked or committed", () => {
		expect(recentMessages(row([session()]))).toEqual([]);
	});

	it("falls back to the latest request and reply of an older collector", () => {
		const finished = session({
			state: "finished",
			prompt: "add the chart",
			response: "Chart added.",
			stateChangedAt: 5_000,
			transitions: [
				{ state: "finished", at: 1_000, outcome: "turn-ended" },
				{ state: "running", at: 4_000 },
				{ state: "waiting", at: 4_200 },
				{ state: "running", at: 4_300 },
				{ state: "finished", at: 5_000, outcome: "turn-ended" },
			],
		});
		expect(recentMessages(row([finished]))).toEqual([
			{ kind: "response", text: "Chart added.", at: 5_000, agent: "claude" },
			{ kind: "prompt", text: "add the chart", at: 4_000 },
		]);
		// Running: no reply yet, the request dated from the turn's start.
		const running = session({
			state: "running",
			prompt: "go",
			response: "stale reply",
			stateChangedAt: 7_000,
		});
		expect(recentMessages(row([running]))).toEqual([
			{ kind: "prompt", text: "go", at: 7_000 },
		]);
		// Without a log, the request still comes before its reply.
		const unlogged = session({
			state: "finished",
			prompt: "go",
			response: "done",
			stateChangedAt: 8_000,
			updatedAt: 9_000,
		});
		expect(recentMessages(row([unlogged])).map((m) => m.at)).toEqual([
			8_000, 7_999,
		]);
	});

	it("prefers the collector's messages when it keeps them", () => {
		const s = session({
			prompt: "latest",
			messages: [{ kind: "prompt", text: "latest", at: 3_000 }],
		});
		expect(recentMessages(row([s]))).toEqual([
			{ kind: "prompt", text: "latest", at: 3_000 },
		]);
	});
});

describe("review fixes for recent messages", () => {
	function commitRepo(subjects: readonly [string, number][]): Repo {
		return {
			name: "app",
			branch: "feat/x",
			dirty: false,
			activityAvailable: true,
			ahead: subjects.length,
			behind: 0,
			changedFiles: 0,
			lastCommitSubject: "",
			lastCommitAt: 0,
			recentCommits: subjects.map(([subject, at]) => ({ subject, at })),
		};
	}

	it("scrubs commit subjects like the collector scrubs messages", () => {
		const r = {
			...row([session()]),
			repos: [
				commitRepo([
					["rotate token=abc", 30],
					["deploy  to\nhttps://me:pw@db.local", 20],
					["x".repeat(400), 10],
				]),
			],
		};
		const [secret, uri, long] = recentMessages(r);
		expect(secret?.text).toBe("[sensitive content omitted]");
		expect(uri?.text).toBe("[sensitive content omitted]");
		expect(long?.text).toBe(`${"x".repeat(300)}…`);
		expect(scrubMessage("fix:  the\n  chart")).toBe("fix: the chart");
	});

	it("keeps the current request when history began mid-turn", () => {
		// Upgraded during a turn: the row kept its prompt, the new collector
		// then recorded only the reply.
		const s = session({
			state: "finished",
			prompt: "add the chart",
			response: "Chart added.",
			stateChangedAt: 5_000,
			transitions: [
				{ state: "running", at: 4_000 },
				{ state: "finished", at: 5_000, outcome: "turn-ended" },
			],
			messages: [{ kind: "response", text: "Chart added.", at: 5_000 }],
		});
		expect(recentMessages(row([s]))).toEqual([
			{ kind: "response", text: "Chart added.", at: 5_000, agent: "claude" },
			{ kind: "prompt", text: "add the chart", at: 4_000 },
		]);
	});

	it("does not repeat a request the collector kept clipped", () => {
		const long = "y".repeat(400);
		const s = session({
			prompt: long,
			messages: [{ kind: "prompt", text: `${"y".repeat(300)}…`, at: 4_000 }],
		});
		expect(recentMessages(row([s]))).toHaveLength(1);
	});

	it("lists a reply before its request recorded in the same second", () => {
		const s = session({
			state: "finished",
			response: "done",
			prompt: "go",
			stateChangedAt: 100,
			messages: [
				{ kind: "prompt", text: "go", at: 100 },
				{ kind: "response", text: "done", at: 100 },
			],
		});
		expect(recentMessages(row([s])).map((m) => m.kind)).toEqual([
			"response",
			"prompt",
		]);
		// Commits keep the CLI's newest-first order on a tie, too.
		const r = {
			...row([session()]),
			repos: [
				commitRepo([
					["second", 50],
					["first", 50],
				]),
			],
		};
		expect(recentMessages(r).map((m) => m.text)).toEqual(["second", "first"]);
	});
});
