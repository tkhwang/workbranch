// One task on an interactive dashboard: its ring, large, beside every session
// that works on it. Work text is in the model only when Settings allows it.
import type { RingModel, RingSession } from "../application/ring";
import { runtimeLabels } from "../domain/model";
import {
	AGENT_NAMES,
	DashboardRing,
	formatElapsed,
	occurrenceKeys,
	summaryLine,
	waitLabel,
} from "./DashboardRing";
import { ProviderIcon } from "./ProviderIcon";

/** With more sessions each takes a single line, so all of them fit. */
const ROOMY_SESSIONS = 5;
/** Sessions the screen holds; the rest are counted, not scrolled to. */
const MAX_SESSIONS = 12;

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

function Session({
	session,
	now,
}: {
	readonly session: RingSession;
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
			{line === "" ? null : <p className="detail-session-facts">{line}</p>}
			{session.activity === undefined ? null : (
				<p className="detail-session-activity">▸ {session.activity}</p>
			)}
		</li>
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
	const hidden = task.sessions.length - MAX_SESSIONS;
	const keys = occurrenceKeys(
		task.sessions.map((session) => `${session.agent}:${session.since}`),
	);
	return (
		<section aria-label={`${task.title} 상세`} className="detail">
			<DashboardRing now={now} number={number} ring={task} size="large" />
			<div className="detail-sessions">
				<h2 className="detail-sessions-title">세션 {task.sessions.length}</h2>
				<ul
					className="detail-session-list"
					data-dense={task.sessions.length > ROOMY_SESSIONS ? "" : undefined}
				>
					{task.sessions.slice(0, MAX_SESSIONS).map((session, index) => (
						<Session key={keys[index]} now={now} session={session} />
					))}
				</ul>
				{hidden > 0 ? (
					<p className="detail-sessions-more">+{hidden} more</p>
				) : null}
			</div>
		</section>
	);
}
