// A task's agent timeline as `application/agentTimeline.ts` laid it out:
// one line per agent, its tool rows under it, time left to right with now
// at the right end. The drawing is for the eye; its words go to a list a
// screen reader reads.
import {
	moreLabel,
	type PlacedText,
	placeTexts,
	type AgentTimeline as Timeline,
	type TimelineBar,
	type TimelineRow,
	type TimelineSegment,
	type TimelineToolRow,
} from "../application/agentTimeline";
import { runtimeLabels } from "../domain/model";
import { AGENT_NAMES, occurrenceKeys, waitLabel } from "./DashboardRing";

/** What a line's state reads as; one nobody sees now is only its last. */
export function stateLabel(segment: TimelineSegment): string {
	const label = segment.failed ? "오류로 끝남" : runtimeLabels[segment.state];
	const reason =
		segment.waitReason === "" ? "" : ` · ${waitLabel(segment.waitReason)}`;
	return segment.confirmed
		? `${label}${reason}`
		: `확인되지 않음 · 마지막 ${label}`;
}

/** Where the axis names the time, as shares of the half hour. */
const AXIS: readonly (readonly [number, string])[] = [
	[0, "30분 전"],
	[1 / 3, "20분"],
	[2 / 3, "10분"],
	[1, "지금"],
];

const percent = (share: number) => `${Number((share * 100).toFixed(3))}%`;

/** The row's name: a merged line's, else its current agent's. */
export function rowName(row: TimelineRow): string {
	const current = row.segments.at(-1);
	if (row.label !== undefined) return row.label;
	if (current === undefined) return "";
	return current.name ?? AGENT_NAMES[current.agent];
}

const toolName = (tool: TimelineToolRow) => tool.groups.join(" · ");

// One screen line of the drawing.
type Line =
	| { readonly kind: "agent"; readonly row: TimelineRow }
	| {
			readonly kind: "tool";
			readonly row: TimelineRow;
			readonly tool: TimelineToolRow;
	  }
	| { readonly kind: "more"; readonly label: string };

function lines(timeline: Timeline): readonly Line[] {
	const more = moreLabel(timeline);
	return [
		...timeline.rows.flatMap((row): Line[] => {
			const current = row.segments.at(-1);
			const tools = row.folded || current === undefined ? [] : current.tools;
			return [
				{ kind: "agent", row },
				...tools.map((tool): Line => ({ kind: "tool", row, tool })),
			];
		}),
		...(more === undefined ? [] : [{ kind: "more", label: more } as const]),
	];
}

function Bar({
	bar,
	text,
}: {
	readonly bar: TimelineBar;
	readonly text: PlacedText | undefined;
}) {
	return (
		<span
			className="tl-bar"
			data-failed={bar.failed ? "" : undefined}
			data-group={bar.group}
			data-running={bar.running ? "" : undefined}
			style={{ left: percent(bar.from), width: percent(bar.to - bar.from) }}
		>
			{text === undefined ? (
				bar.failed ? (
					<span className="tl-bar-text tl-fail">✕</span>
				) : null
			) : (
				<span className="tl-bar-text" data-side={text.side}>
					{text.text}
				</span>
			)}
		</span>
	);
}

function ToolTrack({ tool }: { readonly tool: TimelineToolRow }) {
	const keys = occurrenceKeys(
		tool.bars.map((bar) => `${bar.group}${bar.from}`),
	);
	const placed = placeTexts(tool.bars);
	return (
		<span className="tl-track">
			{tool.bars.map((bar, index) => (
				<Bar bar={bar} key={keys[index]} text={placed[index]} />
			))}
		</span>
	);
}

// The agent's line: its state, its Todo and Ask marks, and, folded, its
// calls as ticks; where subagents ran together, how many returned.
function Segment({
	segment,
	ticks,
}: {
	readonly segment: TimelineSegment;
	readonly ticks: boolean;
}) {
	const markKeys = occurrenceKeys(
		segment.marks.map((m) => `${m.group}${m.at}`),
	);
	const tickKeys = occurrenceKeys(
		segment.ticks.map((t) => `${t.group}${t.at}`),
	);
	return (
		<>
			{segment.spans.map((span) => (
				<span
					className="tl-span"
					data-state={span.state}
					key={`${span.state}${span.from}`}
					style={{
						left: percent(span.from),
						width: percent(span.to - span.from),
					}}
				/>
			))}
			{ticks
				? segment.ticks.map((tick, index) => (
						<span
							className="tl-tick"
							data-failed={tick.failed ? "" : undefined}
							data-group={tick.group}
							key={tickKeys[index]}
							style={{ left: percent(tick.at) }}
						/>
					))
				: null}
			{segment.marks.map((mark, index) => (
				<span
					className="tl-mark"
					data-group={mark.group}
					key={markKeys[index]}
					style={{ left: percent(mark.at) }}
				/>
			))}
			{segment.joinLabel === undefined ? null : (
				<span className="tl-join" style={{ left: percent(segment.to) }}>
					{segment.joinLabel}
				</span>
			)}
			{segment.name === undefined || segment.from <= 0 ? null : (
				<span className="tl-name" style={{ left: percent(segment.from) }}>
					{segment.name}
				</span>
			)}
		</>
	);
}

// Where a subagent's line leaves its parent's and comes back: drawn in one
// SVG over the rows, one unit per line, so the strokes keep their width.
function Forks({ lines: all }: { readonly lines: readonly Line[] }) {
	const rowAt = new Map(
		all.flatMap((line, index) =>
			line.kind === "agent" ? [[line.row.key, index] as const] : [],
		),
	);
	const paths = all.flatMap((line, index) => {
		if (line.kind !== "agent" || line.row.parent === undefined) return [];
		const from = rowAt.get(line.row.parent);
		if (from === undefined) return [];
		const y0 = from + 0.5;
		const y1 = index + 0.5;
		return line.row.segments.flatMap((segment) => [
			...(segment.fork ? [`M${segment.from * 100} ${y0}V${y1}`] : []),
			...(segment.join ? [`M${segment.to * 100} ${y1}V${y0}`] : []),
		]);
	});
	if (paths.length === 0) return null;
	return (
		<svg
			aria-hidden="true"
			className="tl-forks"
			preserveAspectRatio="none"
			viewBox={`0 0 100 ${all.length}`}
		>
			{paths.map((path) => (
				<path d={path} key={path} vectorEffect="non-scaling-stroke" />
			))}
		</svg>
	);
}

// A tool row in words: its calls, and how many failed or still run.
function describeTool(tool: TimelineToolRow): string {
	const calls = tool.bars.reduce((n, bar) => n + bar.count, 0);
	const failed = tool.bars.filter((bar) => bar.failed).length;
	const running = tool.bars.some((bar) => bar.running);
	const how = [failed > 0 ? `실패 ${failed}` : "", running ? "실행 중" : ""]
		.filter(Boolean)
		.join(", ");
	return `${toolName(tool)} ${calls}${how === "" ? "" : ` (${how})`}`;
}

function describe(row: TimelineRow): string {
	const current = row.segments.at(-1);
	const tools = (current?.tools ?? []).map(describeTool).join(", ");
	return [rowName(row), current === undefined ? "" : stateLabel(current), tools]
		.filter(Boolean)
		.join(" · ");
}

/**
 * The timeline; `compact` draws every line folded, for the overview. The
 * caller fits it to the screen first (`fitTimeline`, `compactTimeline`).
 */
export function AgentTimeline({
	timeline,
	variant = "full",
}: {
	readonly timeline: Timeline;
	readonly variant?: "full" | "compact";
}) {
	const drawn = lines(timeline);
	const keys = occurrenceKeys(
		drawn.map((line) =>
			line.kind === "more"
				? "more"
				: line.kind === "agent"
					? line.row.key
					: `${line.row.key}:${toolName(line.tool)}`,
		),
	);
	return (
		<div className="tl" data-variant={variant}>
			{variant === "full" ? (
				<div aria-hidden="true" className="tl-line tl-axis">
					<span />
					<span className="tl-track">
						{AXIS.map(([at, label]) => (
							<span
								className="tl-axis-mark"
								key={label}
								style={{ left: percent(at) }}
							>
								{label}
							</span>
						))}
					</span>
				</div>
			) : null}
			<div aria-hidden="true" className="tl-grid">
				{drawn.map((line, index) => {
					if (line.kind === "more")
						return (
							<div className="tl-line" data-kind="more" key={keys[index]}>
								<span className="tl-label">{line.label}</span>
								<span className="tl-track" />
							</div>
						);
					if (line.kind === "tool")
						return (
							<div className="tl-line" data-kind="tool" key={keys[index]}>
								<span className="tl-label">{toolName(line.tool)}</span>
								<ToolTrack tool={line.tool} />
							</div>
						);
					const { row } = line;
					const current = row.segments.at(-1);
					return (
						<div
							className="tl-line"
							data-kind="agent"
							data-subagent={row.subagent ? "" : undefined}
							key={keys[index]}
						>
							<span className="tl-label">{rowName(row)}</span>
							<span className="tl-track">
								{row.segments.map((segment) => (
									<Segment
										key={segment.key}
										segment={segment}
										ticks={row.folded || segment !== current}
									/>
								))}
							</span>
						</div>
					);
				})}
				<div className="tl-overlay">
					<Forks lines={drawn} />
				</div>
			</div>
			<ul className="ring-sr">
				{timeline.rows.map((row) => (
					<li key={row.key}>{describe(row)}</li>
				))}
				{moreLabel(timeline) === undefined ? null : (
					<li>{moreLabel(timeline)}</li>
				)}
			</ul>
		</div>
	);
}
