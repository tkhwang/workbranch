// Every task on an interactive dashboard, also those "+n more" folds away: a
// page of small rings, each with the number that opens it.
import { pageCount, pageTasks } from "../application/dashboardNav";
import type { RingModel } from "../application/ring";
import { DashboardRing } from "./DashboardRing";

export function DashboardAll({
	tasks,
	numbers,
	page,
	now,
}: {
	readonly tasks: readonly RingModel[];
	/** Number keys by task key. */
	readonly numbers: ReadonlyMap<string, number> | undefined;
	readonly page: number;
	/** Epoch seconds. */
	readonly now: number;
}) {
	const pages = pageCount(tasks.length);
	return (
		<section aria-label="전체 작업" className="all">
			<h2 className="all-title">
				전체 {tasks.length}
				{pages > 1 ? (
					<span className="all-page">
						{" "}
						· {page + 1}/{pages} 페이지
					</span>
				) : null}
			</h2>
			{tasks.length === 0 ? (
				<p className="rings-empty">진행 중인 작업 없음</p>
			) : (
				<div className="all-rings">
					{pageTasks(tasks, page).map((task) => (
						<DashboardRing
							key={task.key}
							now={now}
							number={numbers?.get(task.key)}
							ring={task}
							size="compact"
						/>
					))}
				</div>
			)}
		</section>
	);
}
