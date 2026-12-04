// One task on an interactive dashboard: its ring, large, beside its agent
// timeline (the last half hour, one line per agent with its tool rows) and
// each line's state, then what the sessions did lately, where its worktrees
// stand and its conversation, as far as the screen has room. Work text is
// in the model only when Settings allows it.
import {
	fitTimeline,
	moreLabel,
	type TimelineRow,
	type TimelineSegment,
} from "../application/agentTimeline";
import type { DashboardTask } from "../application/dashboard";
import type { RingModel, RingRepo } from "../application/ring";
import { AgentTimeline, rowName, stateLabel } from "./AgentTimeline";
import {
	ChatMessage,
	DashboardRing,
	formatElapsed,
	occurrenceKeys,
	repoTone,
} from "./DashboardRing";
import { ProviderIcon } from "./ProviderIcon";

/**
 * Timeline lines the panel holds (each `2.4 × --unit` high, the axis
 * apart); `fitTimeline` folds and merges subagents to stay within it.
 */
export const DETAIL_TIMELINE_LINES = 16;
/** Repos listed; the rest are counted. */
const MAX_REPOS = 4;

function stateTone(segment: TimelineSegment): string {
	if (!segment.confirmed) return "unconfirmed";
	return segment.failed ? "error" : segment.state;
}

// Each line's agent, state and time in that state (COMP005 R7 by line).
function States({
	rows,
	more,
	now,
}: {
	readonly rows: readonly TimelineRow[];
	readonly more: string | undefined;
	readonly now: number;
}) {
	const keys = occurrenceKeys(rows.map((row) => row.key));
	return (
		<ul className="detail-states">
			{rows.map((row, index) => {
				const current = row.segments.at(-1);
				if (current === undefined) return null;
				return (
					<li
						className="detail-state"
						data-state={stateTone(current)}
						key={keys[index]}
					>
						<span className="detail-state-agent">
							{row.subagent ? null : <ProviderIcon provider={current.agent} />}
							{rowName(row)}
						</span>
						<span className="detail-state-label">{stateLabel(current)}</span>
						<span className="detail-state-time">
							{formatElapsed(now - current.since)}
						</span>
					</li>
				);
			})}
			{more === undefined ? null : (
				<li className="detail-state">
					<span className="detail-state-time">{more}</span>
				</li>
			)}
		</ul>
	);
}

function Work({ task }: { readonly task: RingModel }) {
	const { work } = task;
	const { log } = work;
	const facts: readonly (readonly [string, string])[] = [
		["실행", formatElapsed(work.runningSeconds)],
		["응답 대기", formatElapsed(work.waitingSeconds)],
		["요청", log === undefined ? "기록 없음" : `${log.requests}`],
		[
			"도구 호출",
			log === undefined
				? "기록 없음"
				: log.failedCalls === 0
					? `${log.calls}`
					: `${log.calls} (실패 ${log.failedCalls})`,
		],
	];
	return (
		<section className="detail-block">
			<h2 className="detail-sessions-title">최근 3시간</h2>
			<dl className="detail-work">
				{facts.map(([label, value]) => (
					<div key={label}>
						<dt>{label}</dt>
						<dd>{value}</dd>
					</div>
				))}
			</dl>
		</section>
	);
}

function repoFacts(repo: RingRepo): string {
	const changes = !repo.dirty
		? "변경 없음"
		: repo.changedFiles === undefined
			? "변경 있음"
			: `변경 파일 ${repo.changedFiles}`;
	return [
		changes,
		repo.ahead > 0 ? `↑${repo.ahead}` : "",
		repo.behind > 0 ? `↓${repo.behind}` : "",
	]
		.filter(Boolean)
		.join(" · ");
}

function Repos({ repos }: { readonly repos: readonly RingRepo[] }) {
	const hidden = repos.length - MAX_REPOS;
	return (
		<section className="detail-block">
			<h2 className="detail-sessions-title">저장소 {repos.length}</h2>
			<ul className="detail-repos">
				{repos.slice(0, MAX_REPOS).map((repo) => (
					<li key={repo.name}>
						<span className="ring-repo-name" data-tone={repoTone(repo.name)}>
							{repo.name}
						</span>
						<span className="detail-repo-branch">{repo.branch}</span>
						<span className="detail-repo-facts">{repoFacts(repo)}</span>
					</li>
				))}
			</ul>
			{hidden > 0 ? (
				<p className="detail-sessions-more">+{hidden} more</p>
			) : null}
		</section>
	);
}

// Listed newest first and drawn upwards from the bottom, so
// what a short screen drops is the oldest.
function Conversation({
	messages,
	now,
}: {
	readonly messages: RingModel["messages"];
	readonly now: number;
}) {
	const keys = occurrenceKeys(
		messages.map((message) => `${message.kind}:${message.at}`),
	);
	return (
		<section aria-label="최근 대화" className="detail-chat">
			{messages.map((message, index) => (
				<ChatMessage key={keys[index]} message={message} now={now} />
			))}
		</section>
	);
}

export function DashboardDetail({
	task,
	number,
	now,
}: {
	readonly task: DashboardTask;
	/** The task's number key, if it has one. */
	readonly number: number | undefined;
	/** Epoch seconds. */
	readonly now: number;
}) {
	const timeline = fitTimeline(task.timeline, DETAIL_TIMELINE_LINES);
	return (
		<section aria-label={`${task.title} 상세`} className="detail">
			{/* The panel says what the agents said, so the ring does not. */}
			<DashboardRing
				now={now}
				number={number}
				ring={{ ...task, message: undefined }}
				size="large"
			/>
			<div className="detail-panel">
				<section aria-label="에이전트" className="detail-agents">
					<h2 className="detail-sessions-title">에이전트 · 최근 30분</h2>
					<AgentTimeline timeline={timeline} />
					<States more={moreLabel(timeline)} now={now} rows={timeline.rows} />
				</section>
				<div className="detail-rest">
					<Work task={task} />
					{task.repos.length === 0 ? null : <Repos repos={task.repos} />}
				</div>
				{task.messages.length === 0 ? null : (
					<Conversation messages={task.messages} now={now} />
				)}
			</div>
		</section>
	);
}
