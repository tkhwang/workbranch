import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import {
	mkdirSync,
	mkdtempSync,
	readFileSync,
	rmSync,
	writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import Ajv2020 from "ajv/dist/2020.js";

const packageRoot = dirname(dirname(fileURLToPath(import.meta.url)));
const repoRoot = resolve(packageRoot, "../..");
const workbranchBin = join(repoRoot, "apps/cli/bin/workbranch");

function readJson(relativePath) {
	return JSON.parse(readFileSync(join(packageRoot, relativePath), "utf8"));
}

function validator() {
	const ajv = new Ajv2020({ allErrors: true });
	ajv.addSchema(
		readJson("schema/workbranch-list.schema.json"),
		"workbranch-list.schema.json",
	);
	ajv.addSchema(
		readJson("schema/workbranch-list-global.schema.json"),
		"workbranch-list-global.schema.json",
	);
	return ajv;
}

function validateOrThrow(validate, value) {
	if (!validate(value)) {
		throw new Error(JSON.stringify(validate.errors, null, 2));
	}
}

function run(command, args, options = {}) {
	return execFileSync(command, args, {
		encoding: "utf8",
		stdio: ["ignore", "pipe", "pipe"],
		...options,
	});
}

function initRemote(tmpRoot, name) {
	const remote = join(tmpRoot, "remotes", `${name}.git`);
	const work = join(tmpRoot, "seed", name);
	mkdirSync(dirname(remote), { recursive: true });
	mkdirSync(dirname(work), { recursive: true });
	run("git", ["init", "--bare", remote]);
	mkdirSync(work, { recursive: true });
	run("git", ["init"], { cwd: work });
	run("git", ["config", "user.email", "tests@example.com"], { cwd: work });
	run("git", ["config", "user.name", "Workbranch Tests"], { cwd: work });
	writeFileSync(join(work, "README.md"), `# ${name}\n`);
	run("git", ["add", "README.md"], { cwd: work });
	run("git", ["commit", "-m", "initial"], { cwd: work });
	run("git", ["branch", "-M", "master"], { cwd: work });
	run("git", ["remote", "add", "origin", remote], { cwd: work });
	run("git", ["push", "-u", "origin", "master"], { cwd: work });
	return remote;
}

function createProject() {
	const tmpRoot = mkdtempSync(join(tmpdir(), "workbranch-contract-"));
	const frontend = initRemote(tmpRoot, "frontend");
	const backend = initRemote(tmpRoot, "backend");
	const project = join(tmpRoot, "fullstack");
	mkdirSync(project, { recursive: true });
	writeFileSync(
		join(project, ".workbranch.config"),
		`PROJECT_NAME fullstack\nMAIN_WORKTREES_DIR _base\nBRANCH_PREFIX feature\nREPO frontend ${frontend} master\nREPO backend ${backend} master\n`,
	);
	run(workbranchBin, ["init", "--no-companion"], { cwd: project });
	run(workbranchBin, ["add", "feat-login"], { cwd: project });
	return { project, tmpRoot };
}

test("fixtures satisfy published list schemas", () => {
	const ajv = validator();
	const validateList = ajv.getSchema("workbranch-list.schema.json");
	const validateGlobal = ajv.getSchema("workbranch-list-global.schema.json");
	assert.ok(validateList);
	assert.ok(validateGlobal);
	validateOrThrow(validateList, readJson("fixtures/list-empty.json"));
	validateOrThrow(validateList, readJson("fixtures/list-with-plans.json"));
	validateOrThrow(
		validateGlobal,
		readJson("fixtures/list-global-with-error.json"),
	);
});

test("base repository rows reject a missing inspection error field", () => {
	const ajv = validator();
	const validateList = ajv.getSchema("workbranch-list.schema.json");
	assert.ok(validateList);
	const document = structuredClone(readJson("fixtures/list-with-plans.json"));
	delete document.baseRepos[0].inspectionError;
	assert.equal(validateList(document), false);
});

test("base repository rows reject an unknown inspection error code", () => {
	const ajv = validator();
	const validateList = ajv.getSchema("workbranch-list.schema.json");
	assert.ok(validateList);
	const document = structuredClone(readJson("fixtures/list-with-plans.json"));
	document.baseRepos[0].inspectionError = "unknown";
	assert.equal(validateList(document), false);
});

test("base repository rows accept valid inspection errors", () => {
	const ajv = validator();
	const validateList = ajv.getSchema("workbranch-list.schema.json");
	assert.ok(validateList);
	const document = structuredClone(readJson("fixtures/list-with-plans.json"));
	document.baseRepos[0] = {
		name: "backend",
		baseBranch: "master",
		branch: "",
		present: false,
		dirty: false,
		changedFiles: 0,
		remoteAvailable: false,
		ahead: 0,
		behind: 0,
		inspectionError: "git-read-failed",
	};
	document.baseRepos[1] = {
		name: "frontend",
		baseBranch: "master",
		branch: "",
		present: false,
		dirty: false,
		changedFiles: 0,
		remoteAvailable: false,
		ahead: 0,
		behind: 0,
		inspectionError: "invalid-worktree",
	};
	validateOrThrow(validateList, document);
});

test("list documents accept legacy payloads without base repositories", () => {
	const ajv = validator();
	const validateList = ajv.getSchema("workbranch-list.schema.json");
	assert.ok(validateList);
	validateOrThrow(validateList, readJson("fixtures/list-empty.json"));
});

test("live CLI list output satisfies contract schema", () => {
	const { project, tmpRoot } = createProject();
	try {
		const ajv = validator();
		const validateList = ajv.getSchema("workbranch-list.schema.json");
		assert.ok(validateList);
		const document = JSON.parse(
			run(workbranchBin, ["list", "--json"], { cwd: project }),
		);
		validateOrThrow(validateList, document);
		assert.equal(document.schemaVersion, 2);
		assert.equal(document.tasks[0].name, "feat-login");
	} finally {
		rmSync(tmpRoot, { recursive: true, force: true });
	}
});

test("live CLI global list output satisfies wrapper schema", () => {
	const { project, tmpRoot } = createProject();
	try {
		const xdg = join(tmpRoot, "xdg");
		mkdirSync(join(xdg, "workbranch-companion"), { recursive: true });
		writeFileSync(
			join(xdg, "workbranch-companion", "projects.md"),
			`# workbranch companion projects\n\n## projects\n- ${project}\n- ${join(tmpRoot, "missing")}\n`,
		);
		const ajv = validator();
		const validateGlobal = ajv.getSchema("workbranch-list-global.schema.json");
		assert.ok(validateGlobal);
		const document = JSON.parse(
			run(workbranchBin, ["list", "--global", "--json"], {
				cwd: tmpRoot,
				env: { ...process.env, XDG_CONFIG_HOME: xdg },
			}),
		);
		validateOrThrow(validateGlobal, document);
		assert.equal(document.schemaVersion, 2);
		assert.equal(document.projects.length, 1);
		assert.equal(document.errors.length, 1);
	} finally {
		rmSync(tmpRoot, { recursive: true, force: true });
	}
});

test("runtime collector snapshot satisfies its independent schema", () => {
 const dir=mkdtempSync(join(tmpdir(),"workbranch-runtime-contract-"));
 try {
  const workspace=join(dir,"task");mkdirSync(workspace);writeFileSync(join(workspace,".workbranch.task"),"# fixture\n");
  const collector=join(repoRoot,"apps/agent-runtime/target/debug/workbranch-agent-runtime");
  const env={...process.env,WORKBRANCH_RUNTIME_DIR:join(dir,"runtime")};
  execFileSync(collector,["ingest","claude"],{env,input:JSON.stringify({session_id:"contract",hook_event_name:"UserPromptSubmit",cwd:workspace,prompt:"Contract fixture"})});
  execFileSync(collector,["ingest","claude"],{env,input:JSON.stringify({session_id:"contract",hook_event_name:"PreToolUse",cwd:workspace,tool_use_id:"edit-1",tool_name:"Edit",tool_input:{file_path:join(workspace,"src","store.rs"),old_string:"a",new_string:"b"}})});
  execFileSync(collector,["ingest","claude"],{env,input:JSON.stringify({session_id:"contract",hook_event_name:"PostToolUse",cwd:workspace,tool_use_id:"todo-1",tool_name:"TodoWrite",tool_input:{todos:[{content:"Write the ring",status:"in_progress"},{content:"Test it",status:"pending"}]}})});
  execFileSync(collector,["ingest","claude"],{env,input:JSON.stringify({session_id:"contract",hook_event_name:"Stop",cwd:workspace})});
  const snapshot=JSON.parse(execFileSync(collector,["snapshot"],{env,encoding:"utf8"}));
  const ajv=new Ajv2020({allErrors:true});
  validateOrThrow(ajv.compile(readJson("schema/workbranch-runtime.schema.json")),snapshot);
  assert.equal(snapshot.sessions.length,1);
  assert.equal(snapshot.sessions[0].prompt,"Contract fixture");
  assert.equal(snapshot.sessions[0].transitions[0].state,"running");
  assert.equal(typeof snapshot.sessions[0].totals.running,"number");
  assert.deepEqual(snapshot.sessions[0].turns.map((t)=>t.kind),["prompt"]);
  assert.deepEqual(snapshot.sessions[0].calls.map((c)=>[c.tool,c.files]),[["Edit",["store.rs"]]]);
  assert.deepEqual(snapshot.sessions[0].todos,{total:2,done:0,active:"Write the ring"});
  assert.deepEqual(snapshot.sessions[0].lastTurn,{startedAt:snapshot.sessions[0].lastTurn.startedAt,filesChanged:1,linesAdded:1,linesRemoved:1,tests:"none",commits:0});
 } finally {rmSync(dir,{recursive:true,force:true});}
});

test("runtime sessions accept a subagent's type and call end times, and documents without them", () => {
	const validate = new Ajv2020({ allErrors: true }).compile(
		readJson("schema/workbranch-runtime.schema.json"),
	);
	const session = {
		workspace: "/task",
		provider: "claude",
		sessionId: "s",
		agentId: "",
		turnId: "",
		state: "running",
		observation: "observed",
		reason: "",
		prompt: "",
		activity: "",
		response: "",
		outcome: "",
		updatedAt: 10,
		stateChangedAt: 10,
		calls: [{ tool: "Bash", at: 1 }],
	};
	const subagent = {
		...session,
		agentId: "helper",
		agentType: "Explore",
		calls: [{ tool: "Bash", at: 1, endedAt: 141 }],
	};
	assert.equal(
		validate({ schemaVersion: 1, sessions: [session, subagent] }),
		true,
	);
	assert.equal(
		validate({ schemaVersion: 1, sessions: [{ ...subagent, agentType: "" }] }),
		false,
	);
	assert.equal(
		validate({
			schemaVersion: 1,
			sessions: [{ ...session, calls: [{ tool: "Bash", at: 1, endedAt: -1 }] }],
		}),
		false,
	);
});
