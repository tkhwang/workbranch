// One task on an interactive dashboard: its ring, large, beside every session
// that works on it, then what they did lately, where its worktrees stand and
// its conversation, as far as the screen has room. Work text is in the model only when Settings allows it.
import type {
	RingModel,
	RingProgress,
	RingRepo,
	RingSession,
	RingSummary,
} from "../application/ring";
import { runtimeLabels } from "../domain/model";
import {
	AGENT_NAMES,
	DashboardRing,
	formatAgo,
	formatElapsed,
	MESSAGE_LABELS,
	occurrenceKeys,
	repoTone,
	summaryLine,
	TEST_MARKS,
	waitLabel,
} from "./DashboardRing";
import { ProviderIcon } from "./ProviderIcon";

/** With more sessions each takes a single line, so all of them fit. */
const ROOMY_SESSIONS = 3;
/** Sessions the screen holds; the rest are counted, not scrolled to. */
const MAX_SESSIONS = 12;
/** Repos listed; the rest are counted. */
const MAX_REPOS = 4;

// What the session's state reads as; one nobody sees now is only its last.
function stateLabel(session: RingSession): string {
	const label = session.failed ? "오류로 끝남" : runtimeLabels[session.state];
	const reason =
		session.waitReason === "" ? "" : ` · ${waitLabel(session.waitReason)}`;
	return session.confirmed
		? `${label}${reason}`
		: `확인되지 않음 · 마지막 ${label}`;
}

function sessionTone(session: RingSession): string {
	if (!session.confirmed) return "unconfirmed";
	return session.failed ? "error" : session.state;
}

// The todo's own words come last, where a long one may be cut.
function facts(session: RingSession): string {
	return [
		session.summary === undefined ? "" : summaryLine(session.summary),
		session.progress === undefined
			? ""
			: `todos ${session.progress.done}/${session.progress.total}` +
				(session.progress.active === undefined
					? ""
					: ` ▸ ${session.progress.active}`),
	]
		.filter(Boolean)
		.join(" · ");
}

const percent = (share: number) => `${Number((share * 100).toFixed(2))}%`;

// The session's last three hours from left to right, now at the right end.
// Its words are the head's; the drawing is for the eye.
function Timeline({ session }: { readonly session: RingSession }) {
	const keys = occurrenceKeys(session.starts.map(percent));
	return (
		<div aria-hidden="true" className="detail-timeline">
			{session.spans.map((span) => (
				<span
					className="detail-timeline-span"
					data-state={span.state}
					key={span.from}
					style={{
						left: percent(span.from),
						width: percent(span.to - span.from),
					}}
				/>
			))}
			{session.starts.map((start, index) => (
				<span
					className="detail-timeline-start"
					key={keys[index]}
					style={{ left: percent(start) }}
				/>
			))}
		</div>
	);
}

function Todos({ progress }: { readonly progress: RingProgress }) {
	return (
		<div className="detail-todos">
			<span className="detail-todos-count">
				todos {progress.done}/{progress.total}
			</span>
			<span aria-hidden="true" className="detail-todos-bar">
				<span
					className="detail-todos-done"
					style={{ width: percent(progress.done / progress.total) }}
				/>
			</span>
			{progress.active === undefined ? null : (
				<span className="detail-todos-active">▸ {progress.active}</span>
			)}
		</div>
	);
}

// What the ended turn left, a chip each.
function Outcome({ summary }: { readonly summary: RingSummary }) {
	return (
		<div className="detail-chips">
			<span className="detail-chip">
				{summary.filesChanged} {summary.filesChanged === 1 ? "file" : "files"}
			</span>
			<span className="detail-chip">
				<span className="detail-added">+{summary.linesAdded}</span>{" "}
				<span className="detail-removed">−{summary.linesRemoved}</span>
			</span>
			<span className="detail-chip" data-tests={summary.tests}>
				tests {TEST_MARKS[summary.tests]}
			</span>
			<span className="detail-chip">
				{summary.commits} {summary.commits === 1 ? "commit" : "commits"}
			</span>
		</div>
	);
}

function Session({
	session,
	now,
	dense,
}: {
	readonly session: RingSession;
	/** One line only. */
	readonly dense: boolean;
	readonly now: number;
}) {
	const line = facts(session);
	return (
		<li className="detail-session" data-state={sessionTone(session)}>
			<div className="detail-session-head">
				<span className="detail-session-agent">
					<ProviderIcon provider={session.agent} />
					{AGENT_NAMES[session.agent]}
					{session.subagent ? (
						<span className="detail-session-sub">subagent</span>
					) : null}
				</span>
				<span className="detail-session-state">{stateLabel(session)}</span>
				<span className="detail-session-time">
					{formatElapsed(now - session.since)}
				</span>
			</div>
			<Timeline session={session} />
			{dense ? (
				line === "" ? null : (
					<p className="detail-session-facts">{line}</p>
				)
			) : (
				<>
					{session.progress === undefined ? null : (
						<Todos progress={session.progress} />
					)}
					{session.summary === undefined ? null : (
						<Outcome summary={session.summary} />
					)}
					{session.activity === undefined ? null : (
						<p className="detail-session-activity">▸ {session.activity}</p>
					)}
				</>
			)}
		</li>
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

// Who speaks is the bubble's side: the user right, an agent left, a commit on
// a line of its own. Listed newest first and drawn upwards from the bottom, so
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
				<div className="chat-row" data-kind={message.kind} key={keys[index]}>
					{message.agent === undefined ? null : (
						<span className="chat-avatar">
							<ProviderIcon provider={message.agent} />
						</span>
					)}
					<div className="chat-body">
						<p className="chat-meta">
							<span className="chat-who">
								{message.agent === undefined
									? MESSAGE_LABELS[message.kind]
									: AGENT_NAMES[message.agent]}
							</span>{" "}
							{formatAgo(message.at, now)}
						</p>
						<div className="chat-bubble">
							<p>{message.text}</p>
						</div>
					</div>
				</div>
			))}
		</section>
	);
}

export function DashboardDetail({
	task,
	number,
	now,
}: {
	readonly task: RingModel;
	/** The task's number key, if it has one. */
	readonly number: number | undefined;
	/** Epoch seconds. */
	readonly now: number;
}) {
	const dense = task.sessions.length > ROOMY_SESSIONS;
	const hidden = task.sessions.length - MAX_SESSIONS;
	const keys = occurrenceKeys(
		task.sessions.map((session) => `${session.agent}:${session.since}`),
	);
	return (
		<section aria-label={`${task.title} 상세`} className="detail">
			{/* The panel says what the sessions do and said, so the ring does not. */}
			<DashboardRing
				now={now}
				number={number}
				ring={{
					...task,
					activity: dense ? task.activity : undefined,
					message: undefined,
				}}
				size="large"
			/>
			<div className="detail-panel">
				<div className="detail-sessions">
					<h2 className="detail-sessions-title">
						세션 {task.sessions.length}
						{dense ? null : (
							<span aria-hidden="true" className="detail-axis">
								3시간 전 → 지금
							</span>
						)}
					</h2>
					<ul
						className="detail-session-list"
						data-dense={dense ? "" : undefined}
					>
						{task.sessions.slice(0, MAX_SESSIONS).map((session, index) => (
							<Session
								dense={dense}
								key={keys[index]}
								now={now}
								session={session}
							/>
						))}
					</ul>
					{hidden > 0 ? (
						<p className="detail-sessions-more">+{hidden} more</p>
					) : null}
				</div>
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
