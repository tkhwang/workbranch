import { Children, isValidElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const tauri = vi.hoisted(() => ({ invoke: vi.fn(), listen: vi.fn() }));
vi.mock("@tauri-apps/api/core", () => ({
	invoke: tauri.invoke,
	isTauri: () => true,
}));
vi.mock("@tauri-apps/api/event", () => ({ listen: tauri.listen }));

// App hands its header the callbacks; the header itself is the real one.
const header = vi.hoisted(() => ({
	open: undefined as (() => void) | undefined,
}));
vi.mock("../src/ui/AgentHeader", async (importOriginal) => {
	const original =
		await importOriginal<typeof import("../src/ui/AgentHeader")>();
	return {
		...original,
		AgentHeader: (props: AgentHeaderProps) => {
			header.open = props.onOpenDashboard;
			return original.AgentHeader(props);
		},
	};
});

import { App } from "../src/App";
import {
	buildDashboardModel,
	type DashboardModel,
} from "../src/application/dashboard";
import { type DashboardView, OVERVIEW } from "../src/application/dashboardNav";
import type { AgentSession } from "../src/domain/model";
import { closeDashboard } from "../src/infrastructure/tauriClient";
import { AgentHeader, type AgentHeaderProps } from "../src/ui/AgentHeader";
import { Dashboard } from "../src/ui/Dashboard";
import { DashboardControls } from "../src/ui/DashboardControls";

const NOW = new Date(2026, 9, 16, 9, 5, 30);
const NOW_SECONDS = Math.floor(NOW.getTime() / 1000);

function session(
	task: string,
	fields: Partial<AgentSession> = {},
): AgentSession {
	return {
		workspace: `/work/${task}`,
		provider: "claude",
		sessionId: `${task}-s`,
		agentId: "",
		turnId: "t",
		state: "running",
		observation: "observed",
		reason: "",
		prompt: "",
		activity: "",
		response: "",
		outcome: "",
		updatedAt: NOW_SECONDS,
		stateChangedAt: NOW_SECONDS - 600,
		...fields,
	};
}

function modelOf(
	sessions: readonly AgentSession[],
	details = false,
): DashboardModel {
	const names = [
		...new Set(sessions.map((s) => s.workspace.replace("/work/", ""))),
	];
	return buildDashboardModel(
		{
			projects: [
				{
					name: "workbranch",
					root: "/work",
					baseRepos: [],
					tasks: names.map((name) => ({
						name,
						path: `/work/${name}`,
						notiCount: 0,
						repos: [],
						updatedAt: 1,
					})),
				},
			],
			errors: [],
		},
		sessions,
		NOW_SECONDS,
		details,
	);
}

/** `live` running tasks and `ended` finished ones, t1 the first in order. */
function tasks(live: number, ended = 0): DashboardModel {
	return modelOf(
		Array.from({ length: live + ended }, (_, index) =>
			session(`t${index + 1}`, {
				state: index < live ? "running" : "finished",
				stateChangedAt: NOW_SECONDS - 60 * (index + 1),
			}),
		),
	);
}

const EMPTY = modelOf([]);

function render(
	onClose?: () => void,
	model = EMPTY,
	view: DashboardView = OVERVIEW,
): string {
	return renderToStaticMarkup(
		<Dashboard
			lockAvailable
			model={model}
			now={NOW}
			theme="claude"
			view={view}
			{...(onClose === undefined ? {} : { onClose })}
		/>,
	);
}

const interactive = (model: DashboardModel, view?: DashboardView) =>
	render(() => undefined, model, view);

const open = (name: string): DashboardView => ({
	kind: "detail",
	key: `/work:${name}`,
	page: 0,
});

const all = (page: number): DashboardView => ({ kind: "all", page });

/** Each number with the task name it stands before. */
function numbers(html: string): readonly (readonly string[])[] {
	return [
		...html.matchAll(
			/<kbd class="task-number">(\d)<\/kbd><span class="(?:ring|rings-more)-name">(\w+)/g,
		),
	].map(([, number, name]) => [number ?? "", name ?? ""]);
}

function findClick(node: ReactNode): (() => void) | undefined {
	let found: (() => void) | undefined;
	const visit = (child: ReactNode): void => {
		if (!isValidElement<{ onClick?: () => void; children?: ReactNode }>(child))
			return;
		found ??= child.props.onClick;
		Children.forEach(child.props.children, visit);
	};
	visit(node);
	return found;
}

describe("interactive dashboard", () => {
	beforeEach(() => {
		tauri.invoke.mockReset();
	});

	it("shows how to close it and no lock", () => {
		const html = interactive(EMPTY);
		expect(html).toContain("data-interactive");
		expect(html).toContain('aria-label="대시보드 닫기"');
		expect(html).toContain(
			"<kbd>f</kbd> 전체 · <kbd>Enter</kbd> <kbd>Esc</kbd> 닫기",
		);
		expect(html).not.toContain("화면 잠김");
		expect(html).not.toContain("<kbd>1</kbd>");
	});

	it("keeps the dashboard over the lock screen free of controls", () => {
		for (const view of [OVERVIEW, open("t1"), all(0)]) {
			const html = render(undefined, tasks(3, 2), view);
			expect(html).toContain("화면 잠김");
			expect(html).not.toContain("<button");
			expect(html).not.toContain("<kbd");
			expect(html).not.toContain("data-interactive");
			expect(html).not.toContain('class="detail"');
			expect(html).not.toContain('class="all"');
		}
	});

	it("closes from its button, out of the keyboard's way", () => {
		let closed = 0;
		const controls = DashboardControls({
			view: OVERVIEW,
			tasks: 0,
			onClose: () => {
				closed += 1;
			},
		});
		findClick(controls)?.();
		expect(closed).toBe(1);
		expect(renderToStaticMarkup(controls)).toContain('tabindex="-1"');
	});

	it("asks Rust to close the dashboard", async () => {
		tauri.invoke.mockResolvedValue(undefined);
		await closeDashboard();
		expect(tauri.invoke).toHaveBeenCalledWith("screensaver_close");
	});
});

describe("task numbers", () => {
	it("numbers rings and the line below them, each task once", () => {
		expect(numbers(interactive(tasks(3, 2)))).toEqual([
			["1", "t1"],
			["2", "t2"],
			["3", "t3"],
			["4", "t4"],
			["5", "t5"],
		]);
	});

	it("numbers nine tasks and no tenth", () => {
		const html = interactive(tasks(7, 4));
		expect(numbers(html)).toEqual(
			Array.from({ length: 9 }, (_, i) => [`${i + 1}`, `t${i + 1}`]),
		);
		expect(html).toContain(">t10<");
		expect(html).toContain("<kbd>1</kbd>–<kbd>9</kbd> 상세");
	});

	it("says which numbers work", () => {
		expect(interactive(tasks(1))).toContain("<kbd>1</kbd> 상세");
		expect(interactive(tasks(2))).toContain("<kbd>1</kbd>–<kbd>2</kbd> 상세");
	});
});

describe("task detail", () => {
	const two = [
		session("t1", {
			sessionId: "lead",
			state: "waiting",
			reason: "permission",
			stateChangedAt: NOW_SECONDS - 5 * 60,
		}),
		session("t1", {
			sessionId: "helper",
			agentId: "agent-1",
			provider: "codex",
			state: "finished",
			stateChangedAt: NOW_SECONDS - 65 * 60,
			activity: "Edit store.rs",
			todos: { total: 4, done: 2, active: "fix the store" },
			lastTurn: {
				startedAt: NOW_SECONDS - 90 * 60,
				filesChanged: 4,
				linesAdded: 530,
				linesRemoved: 133,
				tests: "passed",
				commits: 1,
			},
		}),
	];

	function sessionsIn(html: string): readonly string[] {
		return [...html.matchAll(/<li class="detail-session".*?<\/li>/g)].map(
			([item]) => item.replace(/<svg.*?<\/svg>/g, "").replace(/<[^>]+>/g, "|"),
		);
	}

	it("shows the task's ring, number and each session apart", () => {
		const html = interactive(modelOf(two), open("t1"));
		expect(html.match(/<article/g)).toHaveLength(1);
		expect(html).toContain('data-size="large"');
		expect(numbers(html)).toEqual([["1", "t1"]]);
		const [lead, helper] = sessionsIn(html);
		expect(lead).toMatch(/Claude.*내 응답 대기 · 권한 요청.*5m/);
		expect(lead).not.toContain("subagent");
		expect(helper).toMatch(/Codex.*subagent.*턴 종료.*1h 05m/);
		expect(helper?.replace(/[|\s]+/g, " ")).toMatch(
			/todos 2\/4 .*4 files .*\+530 −133 .*tests ✓ .*1 commit/,
		);
	});

	it("shows work text only with details on", () => {
		const hidden = interactive(modelOf(two), open("t1"));
		expect(hidden).not.toContain("store");
		const shown = interactive(modelOf(two, true), open("t1"));
		expect(shown).toContain("▸ Edit store.rs");
		expect(shown).toContain("▸ fix the store");
	});

	it("adds recent work, repos and the conversation, its words only with details on", () => {
		const worked = session("t1", {
			turns: [
				{ kind: "prompt", at: NOW_SECONDS - 600 },
				{ kind: "agent", at: NOW_SECONDS - 300 },
			],
			calls: [
				{ tool: "Bash", at: NOW_SECONDS - 500 },
				{ tool: "Bash", at: NOW_SECONDS - 400, failed: true },
			],
			messages: [
				{ kind: "prompt", text: "fix the chart", at: NOW_SECONDS - 600 },
				{ kind: "response", text: "chart fixed", at: NOW_SECONDS - 300 },
			],
		});
		const withRepo = (details: boolean) => {
			const model = modelOf([worked], details);
			const repos = [
				{
					name: "api",
					branch: "feat/api",
					dirty: true,
					changedFiles: 3,
					ahead: 2,
					behind: 0,
				},
			];
			return interactive(
				{ ...model, tasks: model.tasks.map((task) => ({ ...task, repos })) },
				open("t1"),
			);
		};
		const hidden = withRepo(false);
		expect(hidden).toContain("<dt>실행</dt><dd>10m</dd>");
		expect(hidden).toContain("<dt>요청</dt><dd>1</dd>");
		expect(hidden).toContain("<dd>2 (실패 1)</dd>");
		expect(hidden).toContain("feat/api");
		expect(hidden).toContain("변경 파일 3 · ↑2");
		expect(hidden).not.toContain("chart");
		expect(hidden).not.toContain("최근 대화");

		const shown = withRepo(true);
		expect(shown).toMatch(
			/chat-row" data-kind="response".*chat-avatar.*Claude.*chart fixed.*chat-row" data-kind="prompt".*fix the chart/,
		);
		expect(shown).toContain("detail-timeline-start");
		// Listed once: the ring leaves its newest message to the conversation.
		expect(shown.match(/chart fixed/g)).toHaveLength(1);
	});

	it("does not count what an older collector never logged", () => {
		const old = interactive(modelOf([session("t1")]), open("t1"));
		expect(old).toContain("<dt>요청</dt><dd>기록 없음</dd>");
		// One such session makes the task's total unknown, too.
		const logged = session("t1", {
			turns: [{ kind: "prompt", at: NOW_SECONDS - 600 }],
		});
		const mixed = [logged, session("t1", { sessionId: "old" })];
		expect(interactive(modelOf(mixed), open("t1"))).toContain(
			"<dt>도구 호출</dt><dd>기록 없음</dd>",
		);
		const ended = session("t1", { sessionId: "ended", state: "finished" });
		expect(interactive(modelOf([logged, ended]), open("t1"))).toContain(
			"<dt>도구 호출</dt><dd>기록 없음</dd>",
		);
		// No span is drawn for a session nobody sees now, but it worked all the
		// same, unless that was before the window.
		for (const observation of ["stale", "uncertain"] as const)
			for (const [ago, calls] of [
				[600, "기록 없음"],
				[4 * 3600, "0"],
			] as const) {
				const at = NOW_SECONDS - ago;
				const unseen = session("t1", {
					sessionId: "unseen",
					state: "finished",
					observation,
					updatedAt: at,
					stateChangedAt: at,
				});
				expect(interactive(modelOf([logged, unseen]), open("t1"))).toContain(
					`<dt>도구 호출</dt><dd>${calls}</dd>`,
				);
			}
		// Empty lists are left out: a turn without calls has none, and a session
		// that did nothing within the window adds nothing.
		const quiet = session("t1", { sessionId: "idle", state: "idle" });
		expect(interactive(modelOf([logged, quiet]), open("t1"))).toContain(
			"<dt>도구 호출</dt><dd>0</dd>",
		);
	});

	it("says which session nobody sees now, and which ended in an error", () => {
		const html = interactive(
			modelOf([
				session("t1", { sessionId: "lead" }),
				session("t1", { sessionId: "lost", observation: "stale" }),
				session("t1", {
					sessionId: "bad",
					state: "finished",
					outcome: "error",
				}),
			]),
			open("t1"),
		);
		expect(html).toContain("확인되지 않음 · 마지막 실행 중");
		expect(html).toMatch(/data-state="error".*오류로 끝남/);
	});

	it("gives many sessions one line each and counts what does not fit", () => {
		const many = (count: number) =>
			interactive(
				modelOf(
					Array.from({ length: count }, (_, i) =>
						session("t1", { sessionId: `s${i}` }),
					),
				),
				open("t1"),
			);
		expect(many(3)).not.toContain("data-dense");
		expect(many(4)).toContain("data-dense");
		expect(sessionsIn(many(12))).toHaveLength(12);
		expect(many(12)).not.toContain("detail-sessions-more");
		expect(sessionsIn(many(14))).toHaveLength(12);
		expect(many(14)).toContain("+2 more");
	});

	it("opens a task that has no ring of its own", () => {
		const html = interactive(tasks(3, 2), open("t5"));
		expect(numbers(html)).toEqual([["5", "t5"]]);
		expect(html).not.toContain("+2 more");
	});

	it("falls back to the rings when the task is gone", () => {
		expect(interactive(tasks(2), open("gone"))).not.toContain('class="detail"');
	});

	it("offers its own keys", () => {
		const html = interactive(tasks(3), open("t1"));
		expect(html).toContain(
			"<kbd>1</kbd>–<kbd>3</kbd> 다른 작업 · <kbd>f</kbd> 전체 · <kbd>Esc</kbd> 뒤로 · <kbd>Enter</kbd> 닫기",
		);
		expect(interactive(tasks(1), open("t1"))).not.toContain("다른 작업");
	});
});

describe("every task", () => {
	const numbered = (from: number, to: number) =>
		Array.from({ length: to - from + 1 }, (_, i) => [
			`${i + 1}`,
			`t${from + i}`,
		]);

	it("shows up to nine tasks on one page, with their numbers", () => {
		const html = interactive(tasks(7, 2), all(0));
		expect(numbers(html)).toEqual(numbered(1, 9));
		expect(html.match(/<article/g)).toHaveLength(9);
		expect(html).not.toContain("more");
		expect(html).toContain("전체 9");
		expect(html).not.toContain("페이지");
		expect(html).toContain(
			"<kbd>1</kbd>–<kbd>9</kbd> 상세 · <kbd>f</kbd> <kbd>Esc</kbd> 뒤로 · <kbd>Enter</kbd> 닫기",
		);
	});

	it("puts the tenth on a second page", () => {
		const model = tasks(7, 3);
		expect(numbers(interactive(model, all(0)))).toEqual(numbered(1, 9));
		const second = interactive(model, all(1));
		expect(numbers(second)).toEqual(numbered(10, 10));
		expect(second).toContain("<kbd>1</kbd> 상세 · <kbd>←</kbd> <kbd>→</kbd>");
		expect(second).toContain("2/2 페이지");
	});

	it("numbers the second page of twelve from 1, and the task opened there", () => {
		const model = tasks(7, 5);
		expect(numbers(interactive(model, all(1)))).toEqual(numbered(10, 12));
		const html = interactive(model, {
			kind: "detail",
			key: "/work:t12",
			page: 1,
		});
		expect(numbers(html)).toEqual([["3", "t12"]]);
		expect(html).toContain("<kbd>1</kbd>–<kbd>3</kbd> 다른 작업");
	});

	it("says when there is none", () => {
		const html = interactive(EMPTY, all(0));
		expect(html).toContain("진행 중인 작업 없음");
		expect(html).not.toContain("<article");
		expect(html).not.toContain("<kbd>1</kbd>");
		expect(html).toContain("<kbd>f</kbd> <kbd>Esc</kbd> 뒤로");
	});
});

describe("the menu bar panel's open button", () => {
	beforeEach(() => {
		tauri.invoke.mockReset().mockResolvedValue(undefined);
	});

	/** Clicks the button with this label, drawing components on the way. */
	function click(node: ReactNode, label: string): void {
		if (Array.isArray(node)) {
			for (const child of node) click(child, label);
			return;
		}
		if (
			!isValidElement<{
				onClick?: () => void;
				children?: ReactNode;
				"aria-label"?: string;
			}>(node)
		)
			return;
		if (typeof node.type === "function") {
			const draw = node.type as (props: unknown) => ReactNode;
			click(draw(node.props), label);
			return;
		}
		if (node.type === "button" && node.props["aria-label"] === label)
			node.props.onClick?.();
		click(node.props.children, label);
	}

	it("calls the header's open callback and no other", () => {
		const onOpenDashboard = vi.fn();
		const other = vi.fn();
		const node = AgentHeader({
			theme: "claude",
			summary: {
				projectCount: 0,
				taskCount: 0,
				active: 0,
				blocked: 0,
				notifications: 0,
			},
			status: "",
			onOpenDashboard,
			onCheckUpdates: other,
			updateAvailable: false,
			onQuit: other,
		});
		click(node, "Open dashboard");
		expect(onOpenDashboard).toHaveBeenCalledOnce();
		expect(other).not.toHaveBeenCalled();
	});

	it("opens the dashboard through Rust", () => {
		renderToStaticMarkup(<App />);
		header.open?.();
		expect(tauri.invoke.mock.calls).toEqual([["screensaver_open"]]);
	});
});
