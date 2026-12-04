// The overview's other face (intent R3, R4): the same tasks as the rings, in
// their order and with their numbers, stacked as compact agent timelines.
// Each task keeps its ring's title and says what the ring's middle would.
import { fitOverviewTimelines } from "../application/agentTimeline";
import type { DashboardTask } from "../application/dashboard";
import { AgentTimeline } from "./AgentTimeline";
import { middleLine, RingTitle } from "./DashboardRing";

/**
 * Compact lines the overview has room for, task heads included, at
 * `--tl-line` each: the screen between the header and the key line.
 */
export const OVERVIEW_TIMELINE_LINES = 30;

export function DashboardTimelines({
	tasks,
	now,
	numbers,
}: {
	readonly tasks: readonly DashboardTask[];
	/** Epoch seconds. */
	readonly now: number;
	readonly numbers: ReadonlyMap<string, number> | undefined;
}) {
	const timelines = fitOverviewTimelines(
		tasks.map((task) => task.timeline),
		OVERVIEW_TIMELINE_LINES,
	);
	return (
		<section aria-label="작업" className="timelines">
			{tasks.map((task, index) => {
				const timeline = timelines[index];
				const middle = middleLine(task, now);
				return (
					<article className="timelines-task" key={task.key}>
						<div className="timelines-head">
							<RingTitle
								now={now}
								number={numbers?.get(task.key)}
								ring={task}
							/>
							{middle === "" ? null : (
								<span className="timelines-middle">{middle}</span>
							)}
						</div>
						{timeline === undefined ? null : (
							<AgentTimeline timeline={timeline} variant="compact" />
						)}
					</article>
				);
			})}
		</section>
	);
}
