import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { MenuSummary } from "../src/application/state";
import { AgentHeader } from "../src/ui/AgentHeader";
import { AgentTabs } from "../src/ui/AgentTabs";
import { ProgressButton } from "../src/ui/ProgressButton";
import { PromptLine } from "../src/ui/PromptLine";
import { StatusToken } from "../src/ui/StatusToken";
import { TerminalPanel } from "../src/ui/TerminalPanel";

const summary: MenuSummary = {
	projectCount: 2,
	taskCount: 3,
	active: 1,
	blocked: 1,
	notifications: 4,
};

const controls = {
	status: "Ready",
	onOpenDashboard: () => undefined,
	onCheckUpdates: () => undefined,
	updateAvailable: false,
	onQuit: () => undefined,
};

describe("agent primitives", () => {
	it("renders the same text-only expanded header anatomy for each theme", () => {
		const claude = renderToStaticMarkup(
			<AgentHeader theme="claude" summary={summary} {...controls} />,
		);
		const codex = renderToStaticMarkup(
			<AgentHeader theme="codex" summary={summary} {...controls} />,
		);

		expect(
			claude.replace('data-agent-header="claude"', 'data-agent-header="theme"'),
		).toBe(
			codex.replace('data-agent-header="codex"', 'data-agent-header="theme"'),
		);
		for (const html of [claude, codex]) {
			expect(html).toContain("<section");
			expect(html).toContain("<h1>Workbranch Companion</h1>");
			expect(html).not.toContain("<fieldset");
			expect(html).not.toContain("<svg");
			expect(html).not.toContain("❯");
			expect(html).not.toContain("&gt;_");
			expect(html).toContain("2 projects · 3 tasks");
			expect(html).not.toContain("1 active");
			expect(html).not.toContain("1 blocked");
			expect(html).not.toContain("4 notifications");
			expect(html).not.toContain("model codex");
			expect(html).not.toContain("directory workbranch");
			expect(html).not.toContain('aria-label="Refresh tasks"');
			expect(html).toContain('aria-label="Check for updates"');
			expect(html).toContain('class="agent-update-glyph"');
			expect(html.match(/class="agent-control[ "]/g)).toHaveLength(3);
			expect(html).toMatch(
				/<button aria-label="Open dashboard"[^>]*title="Open dashboard"/,
			);
			expect(html).not.toContain("data-update-available");
			expect(html).toContain('aria-label="Quit Companion"');
			expect(html).toContain('role="status"');
		}
	});

	it("marks the update control when a newer version is available", () => {
		const html = renderToStaticMarkup(
			<AgentHeader
				theme="claude"
				summary={summary}
				{...controls}
				updateAvailable
			/>,
		);

		expect(html).toContain('aria-label="Updates available"');
		expect(html).toContain('data-update-available="true"');
	});

	it("uses singular inventory labels only for counts of one", () => {
		const singular = renderToStaticMarkup(
			<AgentHeader
				theme="claude"
				summary={{ ...summary, projectCount: 1, taskCount: 1 }}
				{...controls}
			/>,
		);
		const zero = renderToStaticMarkup(
			<AgentHeader
				theme="claude"
				summary={{ ...summary, projectCount: 0, taskCount: 0 }}
				{...controls}
			/>,
		);

		expect(singular).toContain("1 project · 1 task");
		expect(singular).not.toContain("1 projects");
		expect(singular).not.toContain("1 tasks");
		expect(zero).toContain("0 projects · 0 tasks");
	});

	it("renders three text-only accessible terminal tabs", () => {
		const html = renderToStaticMarkup(
			<AgentTabs currentView="usage" onViewChange={() => undefined} />,
		);

		expect(html.match(/<button/g)).toHaveLength(3);
		expect(html).toContain(">Main</button>");
		expect(html).toContain(">Usage</button>");
		expect(html).toContain(">Settings</button>");
		expect(html.match(/aria-current="page"/g)).toHaveLength(1);
		expect(html).not.toContain("<svg");
	});

	it("renders theme-specific terminal panel semantics", () => {
		const claude = renderToStaticMarkup(
			<TerminalPanel theme="claude" label="Projects">
				Content
			</TerminalPanel>,
		);
		const codex = renderToStaticMarkup(
			<TerminalPanel theme="codex" label="Projects">
				Content
			</TerminalPanel>,
		);

		expect(claude).toContain("<fieldset");
		expect(claude).toContain("<legend>Projects</legend>");
		expect(codex).toContain("<section");
		expect(codex).toContain(">Projects</h2>");
	});

	it("renders theme-specific prompt markers in the markup", () => {
		expect(
			renderToStaticMarkup(
				<PromptLine theme="claude">Current step</PromptLine>,
			),
		).toContain("❯");
		expect(
			renderToStaticMarkup(<PromptLine theme="codex">Current step</PromptLine>),
		).toContain("›");
	});

	it("keeps status text visible alongside its marker", () => {
		const html = renderToStaticMarkup(<StatusToken status="running" />);

		expect(html).toContain("실행 중");
		expect(html).toContain('aria-hidden="true"');
	});
});

describe("progress button", () => {
	it("keeps its label until the action runs, then shows that it is running", () => {
		const idle = renderToStaticMarkup(
			<ProgressButton
				pending={false}
				pendingLabel="연결 중…"
				onClick={() => {}}
			>
				연결
			</ProgressButton>,
		);
		expect(idle).toBe('<button type="button">연결</button>');

		const running = renderToStaticMarkup(
			<ProgressButton pending pendingLabel="연결 중…" onClick={() => {}}>
				연결
			</ProgressButton>,
		);
		expect(running).toContain('aria-busy="true"');
		expect(running).toContain('disabled=""');
		expect(running).toContain(
			'<span aria-hidden="true" class="button-spinner"></span>연결 중…',
		);
		expect(running).not.toContain(">연결<");
	});

	it("mutes waiting buttons but keeps the running one legible and still under reduced motion", () => {
		const chrome = readFileSync("src/styles/chrome.css", "utf8");
		const motion = readFileSync("src/styles/motion.css", "utf8");

		expect(chrome).toMatch(
			/button:disabled,\s*select:disabled\s*\{[^}]*color:\s*var\(--faint\)[^}]*opacity:\s*0\.55/s,
		);
		expect(chrome).toMatch(
			/button\[aria-busy="true"\]:disabled\s*\{[^}]*color:\s*var\(--text\)[^}]*opacity:\s*1;/s,
		);
		expect(chrome).toMatch(
			/\.button-spinner\s*\{[^}]*animation:\s*button-spin/s,
		);
		expect(motion).toMatch(
			/prefers-reduced-motion: reduce[\s\S]*\.button-spinner\s*\{\s*animation:\s*none;/,
		);
	});
});
