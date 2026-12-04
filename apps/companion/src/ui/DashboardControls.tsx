// What an interactive dashboard adds to the one over the lock screen: the
// keys that work on this screen, and a close button for when the keyboard is
// elsewhere. Both sit in the page's margins, so the rings keep their place.
import {
	type DashboardView,
	PAGE_TASKS,
	pageCount,
	viewPage,
} from "../application/dashboardNav";

type DashboardControlsProps = {
	readonly view: DashboardView;
	/** How many tasks there are. */
	readonly tasks: number;
	readonly onClose: () => void;
};

/** The number keys that open something on this page. */
function NumberKeys({ last }: { readonly last: number }) {
	return (
		<>
			<kbd>1</kbd>
			{last > 1 ? (
				<>
					–<kbd>{last}</kbd>
				</>
			) : null}
		</>
	);
}

function Keys({ view, tasks }: Omit<DashboardControlsProps, "onClose">) {
	const last = Math.min(tasks - viewPage(view) * PAGE_TASKS, PAGE_TASKS);
	if (view.kind === "detail")
		return (
			<>
				{last > 1 ? (
					<>
						<NumberKeys last={last} /> 다른 작업 ·{" "}
					</>
				) : null}
				<kbd>f</kbd> 전체 · <kbd>Esc</kbd> 뒤로 · <kbd>Enter</kbd> 닫기
			</>
		);
	const numbers =
		last < 1 ? null : (
			<>
				<NumberKeys last={last} /> 상세 ·{" "}
			</>
		);
	if (view.kind === "all")
		return (
			<>
				{numbers}
				{pageCount(tasks) > 1 ? (
					<>
						<kbd>←</kbd> <kbd>→</kbd> 페이지 ·{" "}
					</>
				) : null}
				<kbd>f</kbd> <kbd>Esc</kbd> 뒤로 · <kbd>Enter</kbd> 닫기
			</>
		);
	// t trades rings and timelines, on the overview only.
	return (
		<>
			{numbers}
			<kbd>f</kbd> 전체 · <kbd>t</kbd>{" "}
			{view.timeline === true ? "링" : "타임라인"} · <kbd>Enter</kbd>{" "}
			<kbd>Esc</kbd> 닫기
		</>
	);
}

export function DashboardControls({
	view,
	tasks,
	onClose,
}: DashboardControlsProps) {
	return (
		<>
			{/* Out of the tab order: the page's keys never land on it. */}
			<button
				aria-label="대시보드 닫기"
				className="dashboard-close"
				onClick={onClose}
				tabIndex={-1}
				type="button"
			>
				<span aria-hidden="true">×</span>
			</button>
			<p className="dashboard-keys">
				<Keys tasks={tasks} view={view} />
			</p>
		</>
	);
}
