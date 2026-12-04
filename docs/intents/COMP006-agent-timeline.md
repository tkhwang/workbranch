---
id: COMP006
slug: agent-timeline
module: COMP
created: 2026-12-04T07:41:52.000Z
updated: 2026-12-04T14:41:43.000Z
---
# COMP006 · interactive dashboard 에 agent timeline 추가

## Background
- interactive dashboard 의 상세 화면([COMP005](../../intents/COMP005-dashboard-hot-keys.md) R7)은 task 하나의 큰 링과 세션 목록을 보인다. 세션 행마다 agent·상태·경과 시간과, 최근 3시간을 왼쪽 → 오른쪽으로 그린 얇은 상태 막대(상태 구간과 turn 시작)가 있다. subagent 세션은 `subagent` 표시를 단 별도 행이다. 그래도 가까이 앉아 상세를 연 사람이 알고 싶은 "지금 turn 에서 agent 들이 어떤 순서로 무엇을 했는가"는 잘 보이지 않는다.
  - 상태 막대에는 tool 호출이 없다. 호출은 링 안쪽 점으로만 보이고, 각도로만 시간이 표시되어 순서와 간격을 읽기 어렵다.
  - subagent 행은 부모 행과 이어져 있지 않다. 언제 갈라져 얼마 동안 무엇을 했고 언제 돌아왔는지는 보이지 않는다.
  - 테스트처럼 오래 걸린 호출도 점 하나라서 "4분째 테스트 중"이나 "테스트가 실패했다"가 드러나지 않는다.
- 출발점은 agent 실행을 왼쪽 → 오른쪽 시간 축 위에 그리고 sub-agent 를 가지로 갈라졌다 합치는 컴포넌트 사례(Threads, @growthflo "Agent branches component")다. 이 사례의 블록은 의미 단위 단계("Read 12 sources")라서 우리 hook 데이터로는 그대로 만들 수 없다. 그래서 tool 호출 표현 시안 다섯 가지를 비교해 정했다(Planning hints 의 시안 경로, Decision Log).
- COMP004 Non-goals 의 follow-up "subagent 를 turn 에서 뻗은 가지 링"을 이 intent 가 링 대신 timeline 으로 이어받는다.

## Goal
interactive dashboard 에서 task 의 최근 작업을 왼쪽 → 오른쪽 시간 축 위에 agent 마다 줄을 나눠 그린다. 상세 화면은 이 timeline 을 늘 보이고, 기본 화면은 키 하나로 링과 timeline 을 바꿔 본다. 그래서 가까이서 보는 사람이 다음을 한눈에 알 수 있게 한다.
1. main agent 와 subagent 가 언제 갈라지고 합쳐졌는가.
2. 각 agent 가 언제 어떤 종류의 도구를 썼는가.
3. 오래 걸리는 호출(테스트 등)이 지금 돌고 있는가, 실패했는가.

## Non-goals
- 잠금 화면 위 dashboard 의 변경. 키를 받지 않으므로 언제나 링이다.
- 링 자체(모양, 3시간 한 바퀴, 가운데 요약)의 변경. timeline 은 링 옆이나 링 대신 보이는 다른 보기다.
- timeline 의 3시간 보기. timeline 은 최근 30분이고, 3시간은 링이 맡는다.
- agent 별 context(토큰) 사용량 표시. hook 으로는 오지 않고, transcript 를 읽지 않는다는 COMP004 원칙을 지킨다.
- 모델로 호출을 의미 단위 단계("자료 조사", "초안 작성")로 묶는 것.
- subagent 에게 준 작업 설명(`Agent` 호출의 description) 표시.
  - follow-up intent: subagent 작업 설명을 work details 로 수집해 줄 이름 옆에 표시
- timeline 위의 마우스 hover·클릭으로 호출 세부를 여는 것. dashboard 는 키로만 조작한다.
- 메뉴 막대 칸반과 전체 화면(`f`)의 변경.
- 접힌 subagent 줄을 키로 다시 펼치는 것.
  - follow-up intent: 상세 화면에서 접힌 subagent 줄을 키로 펼쳐 보기

## Success criteria
- subagent 를 동시에 3개 띄운 turn 의 상세 화면에 main 줄 아래로 갈라진 subagent 줄 3개와, 합류 지점의 `3/3` 표시가 보인다.
- 각 agent 줄 아래에 그 agent 가 쓴 도구 묶음만 한 줄씩 있고, 호출이 그 줄의 시각 위치에 보인다.
- 테스트 명령이 도는 동안 Bash 줄의 막대가 `now` 까지 이어지고, 끝나면 실제 걸린 길이와 성공·실패가 남는다.
- subagent 가 5개였던 turn 이 끝난 뒤에도 상세 화면이 넘치거나 스크롤이 생기지 않는다.
- 기본 화면에서 `t` 를 누르면 active task 들이 위아래로 쌓인 압축 timeline 으로 바뀌고, 다시 누르면 링으로 돌아온다. 두 보기 모두에서 번호 키로 상세 화면이 열린다.
- 새 필드가 없는 문서(이전 수집기)에서도 상세 화면과 timeline 보기가 오류 없이 열린다.

## Constraints
- runtime 문서는 schema 1 을 유지한다. 새 데이터는 선택 필드로만 더하고, 필드가 없는 문서도 처리한다(COMP004 과 같은 방식).
- companion 은 지금처럼 `workbranch runtime --json` 문서만 읽는다.
- 수집기 쓰기는 hook 을 보낸 agent 를 늦추지 않는다.
- 파일 이름은 "Show work details" 를 켤 때만 보인다(COMP004 R9 원칙).
- 변화가 없으면 animation frame 을 그리지 않는다. 진행 중 막대는 snapshot 이 도착할 때 갱신한다.
- hook 을 보내는 provider(claude, codex, grok) 모두에서 동작한다. 수집기는 subagent 를 hook 의 `agent_id` 로만 구분하고, 지금 이를 보내는 것은 Claude Code 뿐이다. 그래서 Codex·Grok 세션은 main 줄 하나로 그린다. provider 가 호출 결과 이벤트를 보내지 않으면 그 호출은 시작 시각만으로 그린다.
- agent 는 무채색 이름과 모양으로 구분하고, 색은 상태와 도구 묶음에만 쓴다(COMP004 결정).

## Requirements
- **R1 (MUST)** 상세 화면은 왼쪽에 큰 링, 오른쪽 위에 agent timeline, 그 아래에 상태 요약·작업량·저장소·대화를 둔다. timeline 이 지금의 세션 목록을 대신하고, 세션마다 보이던 agent·상태·경과 시간은 timeline 의 줄 이름과 상태 요약으로 옮긴다.
  - 확인: 상세 화면에 세션 목록이 없고, 각 세션의 agent 와 상태·경과 시간이 줄 이름이나 상태 요약에서 읽힌다.
- **R2 (MUST)** agent timeline 의 시간은 왼쪽 → 오른쪽이고 `now` 는 오른쪽 끝에 고정한다. 시간 창은 최근 30분으로 고정한다.
  - 확인: 진행 중인 호출의 끝이 오른쪽 끝에 붙고, 31분 전에 끝난 호출은 보이지 않는다.
- **R3 (MUST)** 기본 화면은 지금처럼 링이 기본이다. `t` 로 같은 task 들을 위아래로 쌓은 압축 timeline 보기와 바꾼다. 압축 timeline 은 task 마다 머리줄(번호, 이름, 상태, 가운데 요약)과, agent 하나에 한 줄인 timeline(호출은 도구 색 눈금, 분기·합류 유지)이다.
  - 확인: `t` 를 누를 때마다 링 ↔ 압축 timeline 이 바뀌고, 압축 timeline 의 task 마다 머리줄과 agent 줄이 보인다.
- **R4 (MUST)** 기본 화면 timeline 보기는 링 보기와 같은 task 를 같은 순서·번호로 보인다(최대 6개, "+n more" 줄도 같다). 화면을 넘칠 것 같으면 task 마다 subagent 줄을 한 줄(`subagent ×n`)로 합쳐 넘치지 않게 한다.
  - 확인: 같은 번호 키가 두 보기에서 같은 task 의 상세 화면을 열고, subagent 가 많은 task 6개에서도 스크롤이 생기지 않는다.
- **R5 (MUST)** `t` 는 기본 화면에서만 동작한다. 상세 화면에서 `Esc` 로 돌아오면 보던 보기를 유지하고, dashboard 를 닫았다 다시 열면 링 보기로 시작한다. 키 안내 줄에 `t` 를 보인다.
  - 확인: 상세 화면에서 `t` 는 아무 일도 하지 않고, timeline 보기 → 상세 → `Esc` 는 timeline 보기로, 닫았다 열면 링 보기로 돌아온다.
- **R6 (MUST)** task 의 세션마다 agent 줄을 둔다. 줄 선은 상태를 보인다: 실행 중은 초록 실선, subagent 결과를 기다리는 동안은 회색 점선, 턴 종료는 노란 점선.
  - 확인: 세 상태를 지나는 세션의 줄이 구간마다 다른 선으로 그려진다.
- **R7 (MUST)** subagent 줄은 부모 줄에서 갈라져(분기점) 끝난 뒤 부모 줄로 합쳐진다(합류점). 동시에 띄운 subagent 수를 합류점에 `n/n` 으로 보인다. `Agent`/`Task` 호출 자체는 도구 막대로 그리지 않는다.
  - 확인: subagent 3개를 띄운 turn 에서 분기선 3개와 합류점의 `3/3` 이 보이고, Agent 도구 막대는 없다.
- **R8 (MUST)** 같은 task 의 서로 다른 top-level 세션은 분기선 없이 나란한 줄로 그린다.
  - 확인: 한 task 에서 Claude 와 Codex 세션을 함께 돌리면 두 줄이 분기선 없이 나란히 보인다.
- **R9 (SHOULD)** subagent 줄 이름은 subagent 종류(예: `Explore`, `general-purpose`)이고, 같은 종류가 여럿이면 번호를 붙인다. 종류를 모르면 `subagent n` 이다.
  - 확인: `Explore` 둘과 `general-purpose` 하나를 띄우면 `Explore 1`, `Explore 2`, `general-purpose` 로, 종류 필드가 없는 문서에서는 `subagent 1…` 로 보인다.
- **R10 (SHOULD)** 끝난 subagent 줄은 그 뒤 시작한 subagent 가 같은 자리를 다시 쓴다.
  - 확인: subagent 를 차례로 둘 띄우면(겹치지 않게) 같은 높이의 줄에 그려진다.
- **R11 (MUST)** 각 agent 줄 아래에 그 agent 가 시간 창 안에서 쓴 도구 묶음만 한 줄씩, 고정된 순서로 둔다. 왼쪽에 묶음 이름을 보인다. 묶음은 기존 링의 도구 묶음과 같다.
  - 확인: Read·Bash 만 쓴 agent 아래에는 그 두 줄만, 늘 같은 순서로, 이름과 함께 보인다.
- **R12 (MUST)** 호출은 그 묶음 줄 위의 막대로 그린다. 화면에서 가까운 호출은 막대 하나로 잇고 옆에 횟수를 보인다. 실패한 호출은 ✕ 로 표시한다.
  - 확인: 몇 초 사이 Read 5번은 막대 하나와 `5` 로, 실패한 Bash 호출은 ✕ 와 함께 보인다.
- **R13 (MUST)** 종료 시각을 아는 호출은 길이와 상관없이 시작~끝 실제 길이로 그린다(짧은 호출은 최소 폭). 진행 중인 호출은 `now` 까지 늘린다. 30초 이상 걸린(또는 30초 넘게 돌고 있는) 호출에만 걸린 시간과 성공·실패 글자(`test 2m20s ✓`)를 붙인다.
  - 확인: 2분 걸리는 테스트가 도는 동안 막대가 `now` 까지 늘고, 끝나면 2분 길이와 `2m…s ✓/✕` 가 남는다. 5초짜리 호출에는 글자가 없다.
- **R14 (SHOULD)** Todo·Ask 처럼 드문 묶음은 줄을 따로 두지 않고 agent 줄 위의 빈 원으로 그린다.
  - 확인: TodoWrite 호출이 도구 줄이 아니라 agent 줄 위의 빈 원으로 보인다.
- **R15 (MUST)** subagent 줄의 도구 묶음은 최대 3줄이다. 넘으면 많이 쓴 묶음 2개만 남기고 나머지는 한 줄로 합친다.
  - 확인: 도구 묶음 5가지를 쓴 subagent 아래에 줄이 3개만 있다.
- **R16 (MUST)** 합류까지 끝난 subagent 줄은 한 줄짜리 색 눈금으로 접는다.
  - 확인: 합류한 subagent 는 도구 줄 없이 한 줄 눈금으로 보인다.
- **R17 (MUST)** 상세 화면 timeline 이 화면을 넘칠 것 같으면 차례로 줄인다: 합류한 subagent 칸을 접고, 그래도 넘치면 돌고 있는 subagent 칸을 오래된 것부터 접고, 그래도 넘치면 접힌 칸을 오래된 것부터 `+n subagent` 한 줄로 합친다. main 줄과 그 도구 줄은 언제나 펼쳐 둔다. 스크롤은 생기지 않는다. 접힌 줄을 키로 펼치지는 않는다.
  - 확인: subagent 5개가 동시에 도는 동안과 끝난 뒤 모두 상세 화면에 스크롤이 없고, main 도구 줄은 펼쳐져 있다.
- **R18 (SHOULD)** "Show work details" 가 켜져 있으면 막대 옆 횟수에 파일 이름을 붙인다.
  - 확인: 설정을 켜면 Read 막대 옆에 파일 이름이 보이고, 끄면 횟수만 보인다.
- **R19 (MUST)** 수집기는 subagent 종류와 호출 종료 시각을 runtime 문서에 낸다.
  - 확인: Claude Code 에서 subagent 와 Bash 호출을 한 뒤 `workbranch runtime --json` 에 해당 세션의 종류와 호출의 종료 시각이 있다.

## Open questions
_None._

## Planning hints
- 시안(task 루트, 저장소 밖 `mockups/`):
  - `dashboard-flow.html`: 채택한 최종 구성. 키(`1`–`3`, `t`, `Esc`, `Enter`)로 잠금 화면·기본 화면(링 ↔ timeline)·상세 화면을 눌러 볼 수 있다.
  - `agent-timeline.html`: tool 호출 표현 비교. 시안 E 가 채택안이고 A–D 는 비교용이다.
  - `detail-layout.html`: 링과 timeline 배치 비교(① 좌우, ②+④ 위아래, ③ 키 전환).
  - 공용 코드 `timeline-core.js`, `layout-core.js`.
- 상세 화면에서 timeline 높이가 task 마다 달라 오른쪽 패널의 세로 정렬이 들쑥날쑥하다(시안에서 확인). 위에 붙일지 가운데에 둘지는 계획에서 정한다.
- 데이터 연결: 수집기 세션 키는 `(workspace, provider, session, agent)` 이다. subagent 세션은 부모와 `sessionId` 가 같고 `agentId` 만 다르다. 합류는 기존 `SubagentStop`(`turns` 의 `agent`)이고, 분기는 부모의 `Agent`/`Task` 호출 시작 또는 subagent 세션의 첫 기록이다.
- 지금 상세 화면: `apps/companion/src/ui/DashboardDetail.tsx` 의 `Timeline`(세션별 3시간 상태 막대, `RingSession.spans`·`starts`), `Session` 행(`subagent` 표시는 `ring.ts` 의 `subagent: session.agentId !== ""`).
- 새 선택 필드 후보: 세션 `agentType`(Claude Code `SubagentStart` hook 의 `agent_type`. 플러그인 `hooks.json` 은 지금 `SubagentStop` 만 등록하므로 `SubagentStart` 등록이 필요하고, payload 모양은 실제 세션으로 확인 필요), 호출 `endedAt`(`PostToolUse`/`PostToolUseFailure` 시각, 지금은 `store.rs` 의 `complete_call` 이 `kind` 에 ` done` 만 남긴다).
- 도구 묶음: `apps/companion/src/application/ring.ts` 의 `TOOL_GROUPS`·`toolGroup()` 을 재사용한다.
- 화면: `src/ui/Dashboard.tsx`, `src/ui/DashboardRing.tsx`, COMP005 의 상세 화면 모델. 정적 SVG 와 진행 중 막대를 나눈다.
- slice 순서(Q8): 상세 화면 agent timeline → 기본 화면 `t` 압축 timeline → 수집기 새 데이터(`agentType`, `endedAt`). 앞 두 slice 는 새 필드 없이도 그려지고, 셋째 slice 가 줄 이름과 긴 호출의 실제 길이를 채운다.
- spec 갱신: `docs/specs/comp/screensaver.md` 상세 화면, `docs/specs/comp/runtime-snapshot.md` 세션·호출 필드.

## Decision Log
- 2026-12-04 · Q1 어디에 넣을까 → interactive dashboard 상세 화면. 잠금 화면 링은 그대로 · 링은 3m 거리에서 읽히도록 만든 화면이고, timeline 은 글자와 정보가 많아 가까이서 보는 화면이다.
- 2026-12-04 · Q2 tool 호출 표현 → agent 안에서 도구 묶음마다 한 줄(시안 E) · 호출 점(A)은 색으로만 읽히고, 연속 묶음 블록(B·C)은 번갈아 쓰면 잘게 쪼개지고, 작업 구간 블록(D)은 todo 가 없으면 이름이 약하다. E 는 글자 없이 위치로 읽히고 3시간 창에서도 구조가 유지된다.
- 2026-12-04 · Q3 세로 공간 → 드문 묶음은 점, subagent 3줄 상한, 합류한 subagent 칸 접기 · E 는 세로를 가장 많이 써서, 지나간 subagent 는 접고 지금 하는 일에 자리를 준다.
- 2026-12-04 · Q4 Context 사용량 패널 → 넣지 않는다 · hook 에 토큰 정보가 없고 transcript 를 읽지 않는다.
- 2026-12-04 · Q5 세션 목록과의 관계 → 상세 화면에서 timeline 이 세션 목록을 대신한다 · 같은 세션이 두 번 나오지 않고, COMP005 R7 의 agent·상태·경과 시간은 줄 이름과 상태 요약으로 지킨다.
- 2026-12-04 · Q6 링과 timeline 배치 → 상세 화면은 좌우(큰 링 + 오른쪽 timeline), 기본 화면은 링이 기본이고 `t` 로 task 별 압축 timeline 과 전환, 잠금 화면은 링 · 상세에서는 링과 timeline 을 함께 보는 것이 좋고, 기본 화면에서 링 3개와 timeline 을 함께 둘 자리는 없다. 시안 dashboard-flow.html 로 확인.
- 2026-12-04 · Q7 전환 규칙 → timeline 은 30분 고정(3시간은 링), `t` 는 기본 화면에서만, `Esc` 로 돌아오면 보던 보기 유지, 다시 열면 링, 기본 화면 압축 timeline 은 agent 한 줄로 통일 · 키를 늘리지 않고, 기본 화면은 훑어보기·상세 화면은 자세히 보기로 역할을 나눈다.
- 2026-12-04 · Q8 범위 → 상세 화면 timeline, 기본 화면 `t` 전환, 수집기 새 데이터를 한 intent 로 묶고 slice 로 나눈다 · 같은 그리기 규칙과 결정(Q5–Q7)에서 나왔고, 긴 호출의 실제 길이는 Success criteria 에 필요하다.
- 2026-12-04 · Q9 기본 화면 timeline 의 task → 링 보기와 같은 task·순서·번호, 넘치면 task 마다 subagent 줄을 한 줄로 합친다 · 번호 키가 두 보기에서 같은 task 를 가리키고, 링 배치가 이미 화면에 맞게 task 수를 정해 둔다.
- 2026-12-04 · Q10 상세 화면 넘침 → 합류한 칸 접기 → 돌고 있는 칸도 오래된 것부터 접기 → 접힌 칸을 오래된 것부터 `+n subagent` 로 합치기, main 은 늘 펼침 · 화면에 맞춰 단계적으로 줄고, 지금 하는 일이 가장 늦게 줄어든다.
- 2026-12-04 · Q11 긴 호출 기준 → 종료 시각을 아는 호출은 모두 실제 길이(최소 폭), 진행 중은 `now` 까지, 걸린 시간·결과 글자는 30초 이상만 · 그리기 규칙이 하나라 기준 앞뒤로 모양이 갑자기 바뀌지 않고, 30분 창에서 짧은 호출은 어차피 최소 폭이며, 글자는 기준으로 걸러 막대마다 숫자가 붙지 않는다. 분류된 명령만 고르면 분류되지 않은 긴 스크립트를 놓친다.
- 2026-12-04 · Q12 접힌 줄 펼치기 키 → 두지 않는다. 접기는 화면 공간에 맞춘 자동 규칙만 따르고, 펼치기 키는 follow-up · 상세 화면에 선택 상태와 새 키를 들이지 않고(Q7, hover·클릭 없음), 지금 하는 일은 늘 펼쳐져 있다.
- 2026-12-04 · MUST/SHOULD 분류 → 줄 이름 종류(R9)·줄 재사용(R10)·드문 묶음 원(R14)·파일 이름(R18)은 SHOULD, 나머지는 MUST · SHOULD 항목이 빠져도 세 가지 목표(분기·합류, 도구 사용, 긴 호출)는 보인다.

## Outcome
- 2026-12-05 · **Go with follow-ups**
- 배포된 것:
  - R1, R2, R6–R18: 상세 화면이 왼쪽 큰 링, 오른쪽 최근 30분 agent timeline(세션마다 줄, 상태 선, subagent 분기·합류와 `n/n`, 도구 묶음 줄과 막대, 30초 이상 호출의 시간·결과, Todo·Ask 빈 원, 16줄 안으로 접기·`+n subagent`)과 줄마다 상태 요약을 보인다. 세션 목록은 없어졌다. 막대 글은 겹치지 않게 안·뒤·앞에 두거나 줄여서 뺀다.
  - R3–R5: 기본 화면에서 `t` 로 링과 압축 timeline 보기를 바꾼다(같은 task·순서·번호·"+n more", 넘치면 `subagent ×n`). 상세·전체에서 돌아오면 그 보기를 유지하고, 창이 키보드를 잃거나 다시 열면·잠금 화면 위에서는 링이다. 키 안내에 `t` 가 있다.
  - R19: 수집기 store schema 4(`tool_calls.ended`), snapshot 의 `calls[].endedAt` 과 세션 `agentType`, Claude Code `SubagentStart` 수집과 플러그인 등록.
- 검증: `run: 2026-12-05 02:05 (재검증) · stale: no · audit: self`. `tasks 16/16 done + Fixes 4/4 · R-ids 19/19 complete · tests sound · Quality bar 18/18 met`. 사람 확인 3건(실제 해상도, 키 동작, 실제 Claude Code 세션의 `agentType`·`endedAt`) pass. cli 테스트 2건·contract format 2개 파일 실패는 작업 전부터 있었다.
- note: 진행 중 호출을 `now` 까지 늘리는 것은 그 세션에 끝난 호출이 하나라도 있을 때뿐이라, 새 수집기라도 첫 호출이 도는 동안은 최소 폭이다(이전 수집기와 구별할 수 없음).
- 결정: timeline 모델은 링처럼 1초마다 다시 만든다(최악 측정 12.8ms, Quality bar 를 측정치로 바꿈).
- follow-ups:
  - follow-up intent: subagent 작업 설명을 work details 로 수집해 줄 이름 옆에 표시
  - follow-up intent: 상세 화면에서 접힌 subagent 줄을 키로 펼쳐 보기
  - 링도 timeline 의 도구 묶음 색 변수(`--tool-*`)를 쓰게 할지 정하기
  - `SubagentStart` 실제 payload 를 캡처해 fixture 를 바꾸기(지금은 문서 기준)
  - agent-runtime 코드·테스트의 rustfmt 정리(CI 에 rustfmt 없음)
