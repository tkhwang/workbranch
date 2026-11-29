---
id: COMP005
slug: dashboard-hot-keys
module: COMP
created: 2026-11-28T21:19:52.000Z
updated: 2026-11-29T03:54:26.000Z
---
# COMP005 · 잠기지 않은 dashboard 를 hot key 로 조작하기

## Background
- dashboard([COMP004](COMP004-ring-dashboard.md), [screensaver spec](../specs/comp/screensaver.md))는 보기 전용이다. 잠기지 않은 상태에서 띄우는 미리 보기도 키를 누르거나 마우스를 움직이면 바로 닫혀, 자세히 볼 방법이 없다.
- 링은 큰 링 최대 3개, 작은 링 최대 6개까지만 그린다. 나머지 task 는 "+n more" 한 줄로만 보인다.
- 미리 보기는 Settings 의 "Show now" 로만 열 수 있어 평소에 쓰기 어렵다.
- 잠금 화면 위의 dashboard 는 키를 받을 수 없다. 잠긴 동안의 키 입력은 macOS 암호 칸으로 가고, companion 은 입력이 있었다는 것만 안다.

## Goal
잠기지 않은 Mac 에서 dashboard 를 열어 두고, hot key 로 task 하나를 자세히 보거나 전체 task 를 한 화면에서 훑어보고, 원할 때 명시적으로 닫을 수 있다.

## Non-goals
- 잠금 화면(화면보호기 포함) 위 dashboard 의 hot key. 지금처럼 아무 입력이나 오면 비켜난다.
- 덮임, 잠금, 무작업 덮임 시간, 전원 유지 규칙 변경.
- dashboard 에서 agent 에 응답하거나 task 를 바꾸는 조작. 보기 전용이다.
- hot key 사용자 지정.
- 전역 단축키로 dashboard 열기.
  - follow-up intent: 전역 단축키로 interactive dashboard 열기

## Success criteria
- 키를 잘못 누르거나 마우스를 움직여도 dashboard 가 닫히지 않는다.
- 메뉴 막대 패널에서 클릭 한 번으로 dashboard 를 열고, `Enter` 한 번으로 닫아 이전 앱에서 바로 타이핑할 수 있다.
- task 가 12개여도 키만으로 모든 task 의 상세 화면을 볼 수 있다.
- dashboard 화면이 응답하지 않아도 키보드로 닫을 수 있다.
- 잠금 화면 위 dashboard 의 동작은 이전과 같다.

## Constraints
- 새 macOS 권한(손쉬운 사용·입력 모니터링·화면 기록)을 요청하지 않는다.
- 잠금 화면 위 dashboard 창은 지금처럼 키보드와 마우스를 받지 않는다.
- "Show work details" 가 꺼져 있으면 파일 이름, 지금 하는 일, 메시지, todo 글은 어느 화면에도 나오지 않는다.
- 변화가 없으면 애니메이션 frame 을 그리지 않는다(COMP004 와 같다).

## Requirements
용어: **interactive dashboard** 는 잠기지 않은 상태에서 사용자가 연 dashboard 다. 지금의 미리 보기를 대신한다. 화면은 **기본**(링), **상세**(task 하나), **전체**(모든 task) 세 가지다.

- R1 (MUST) 메뉴 막대 패널의 버튼과 Settings 의 "Show now" 로 interactive dashboard 를 연다. 잠금 화면 위 dashboard 기능이 꺼져 있어도 열린다.
  - acceptance: 기능을 끈 상태에서 두 곳 모두 모든 모니터에 dashboard 를 띄운다.
- R2 (MUST) interactive dashboard 는 열리면 키보드 포커스를 받고, 닫히면 이전 앱으로 돌려준다.
  - acceptance: 편집기를 쓰다 열고 닫으면 클릭 없이 편집기에 바로 입력된다. 열려 있는 동안 누른 키는 편집기에 들어가지 않는다.
- R3 (MUST) `Enter` 는 어느 화면에서나 닫는다. `Esc` 는 상세·전체 화면에서는 기본 화면으로, 기본 화면에서는 닫는다. 다른 키, 마우스 이동, 닫기 버튼이 아닌 곳의 클릭은 닫지 않는다.
  - acceptance: 상세 화면에서 `Esc` 두 번이면 닫히고 `Enter` 는 한 번에 닫힌다. 마우스를 움직이고 `a` 를 눌러도 그대로 있다.
- R4 (MUST) task 는 응답 대기 → 실행 중 → 턴 종료, 같은 상태에서는 최근 활동 순으로 번호를 받고, 앞의 9개에 `1`~`9` 를 보인다. 링과 "+n more" 줄에 번호가 보인다.
  - acceptance: task 가 5개이면 화면에 1~5 가 한 번씩 보이고, 순서가 바뀌면 번호도 따라 바뀐다.
- R5 (MUST) 숫자 키는 그 번호의 task 상세 화면을 연다. 같은 번호를 다시 누르면 기본 화면, 다른 번호를 누르면 그 task 로 바뀐다. 없는 번호는 무시한다.
  - acceptance: `1`, `2`, `2` 를 누르면 1번 상세, 2번 상세, 기본 화면 순으로 바뀐다.
- R6 (MUST) 열린 상세 화면은 번호가 아니라 task 에 고정된다. 그 task 가 화면 대상에서 사라지면 기본 화면으로 돌아간다. 상세가 보이는 동안 "같은 번호"는 그 task 의 현재 번호다.
  - acceptance: 1번 task 상세를 연 뒤 다른 task 가 1번이 되어도 보던 task 가 그대로 보인다.
- R7 (MUST) 상세 화면은 task 의 큰 링과 함께 그 task 의 세션마다 agent, 상태, 경과 시간을 보인다. 세션이 12개를 넘으면 앞의 12개와 나머지 수를 보인다. todo 진행과 턴 종료 요약은 데이터가 있을 때 보인다.
  - acceptance: 세션이 두 개인 task 의 상세에 두 세션이 나뉘어 보인다. 이전 수집기의 문서에서도 오류가 없다.
- R8 (MUST) `f` 는 "+n more" 에 접힌 task 까지 모두 보이는 전체 화면을 열고, 다시 누르면 기본 화면으로 돌아간다. 9개를 넘으면 9개씩 페이지로 나누어 `←` / `→` 로 넘기고, 번호는 페이지마다 `1` 부터 다시 매긴다. 여기서 연 상세의 숫자 키는 그 페이지의 번호를 따른다.
  - acceptance: task 12개에서 `f` 를 누르면 9개와 3개의 두 페이지이고, `→` 로 2페이지에 가서 `3` 을 누르면 12번째 task 의 상세가 열린다. 화면 밖으로 넘치거나 스크롤이 생기지 않는다.
- R9 (MUST) `Enter` 와 `Esc` 는 dashboard 화면이 멈춰도 동작한다. 멈춘 동안 `Esc` 는 바로 닫는다. 포커스를 잃어도 다시 얻을 수 있고, 클릭할 수 있는 닫기 버튼이 있다.
  - acceptance: 화면이 응답하지 않게 만든 뒤 `Enter` 와 `Esc` 각각으로 닫힌다. 다른 앱으로 전환했다 dashboard 를 클릭하면 hot key 가 다시 동작한다.
- R10 (MUST) 모니터가 여러 개이면 상세·전체 화면은 키보드를 받는 모니터에만 나오고, 닫기는 모든 모니터에서 함께 일어난다. 처음에는 마우스 포인터가 있는 모니터가 키보드를 받는다.
  - acceptance: 모니터 두 개에서 열면 `1` 은 포인터가 있던 쪽만 바꾸고 `Enter` 는 둘 다 닫는다.
- R11 (MUST) macOS 화면보호기가 시작되거나 화면이 잠기면 interactive dashboard 는 닫힌다. 기능이 켜져 있고 덮임 조건이 맞으면 기존 규칙대로 잠금 화면 위 dashboard 가 뜨고, 이때 상세·전체 화면은 이어지지 않는다.
  - acceptance: 상세를 연 채 화면보호기가 시작되거나 잠그면 닫히고, 이후 잠금 화면 위에는 기본 화면만 보인다. 그 화면에서 아무 키나 누르면 비켜난다.
- R12 (SHOULD) interactive dashboard 에 현재 화면에서 쓸 수 있는 키 안내를 한 줄로 보인다. 잠금 화면 위 dashboard 에는 키 안내, 번호, 닫기 버튼이 없다.
  - acceptance: 두 종류의 dashboard 를 비교하면 interactive 쪽에만 안내, 번호, 닫기 버튼이 있다.

## Open questions
_None._

## Planning hints
- 상태 기계: `apps/companion/src-tauri/src/screensaver/machine.rs` 의 `Shown::Preview` 는 idle 감소를 입력으로 보고 닫는다. 명시적 닫기 이벤트로 바꾸고 `PREVIEW_GRACE_SAMPLES` 가 더 필요한지 확인한다. 잠김 때 닫는 분기는 유지한다.
- 창: `screensaver/windows.rs` 는 `focused(false)`, `screensaver/macos.rs` 의 `raise` 는 `orderFrontRegardless` 만 부른다. 앱은 `ActivationPolicy::Accessory` 이므로 preview 만 앱 활성화와 key window 지정이 필요하다. 테두리 없는 창과 SkyLight space 에서 포커스를 받는지 먼저 실험한다.
- 탈출구: 앱 안의 key event 를 Rust(예: `NSEvent` local monitor)에서 받으면 추가 권한 없이 가능할 것으로 본다(미확인). 화면 단계는 웹이 알고 있으므로, 응답이 없을 때 `Esc` 를 닫기로 처리할 방법을 정한다.
- 화면: `src/DashboardApp.tsx`, `src/ui/Dashboard.tsx`, `src/ui/DashboardRing.tsx`. `dashboardLayout()` 의 링은 항상 정렬된 목록의 앞부분이라 번호와 링 순서가 맞는다. 상세의 세션 목록은 지금 `RingModel` 에 없을 수 있다.
- capability `dashboard` 는 권한을 최소로 유지하고, 닫기 요청은 interactive 창에서만 받는다.
- spec 갱신: `docs/specs/comp/screensaver.md` 의 창·화면 구성·미리 보기·구조.

## Decision Log
- 2026-11-29 · hot key 범위 → 잠기지 않은 dashboard 에만 · 잠긴 동안 키는 암호 칸으로 가고, 화면을 덮어 두면 암호 칸이 가려진다.
- 2026-11-29 · 여는 방법 → 메뉴 막대 패널 버튼을 먼저, 전역 단축키는 뒤로 · 지금은 Settings 에서만 열 수 있다.
- 2026-11-29 · `Esc` → 한 단계씩, `Enter` → 바로 닫기 · 상세에서 습관적으로 누른 `Esc` 가 전체를 닫지 않게 한다.
- 2026-11-29 · 번호 단위 → task · 링과 "활성 세션" 개수가 이미 task 단위다.
- 2026-11-29 · `f` → 접힌 task 까지 모두 보이는 화면 · COMP004 follow-up 의 "`F` 전체 화면" 대신 사용자가 정한 뜻을 따른다.
- 2026-11-29 · Q1 전체 화면의 페이지 키 → `←` / `→` · 숫자·`f` 와 겹치지 않는다.
- 2026-11-29 · Q2 열린 채 macOS 화면보호기가 시작되면 → 닫고 기존 규칙에 맡긴다 · 잠기지 않은 화면 위에 남지 않고, 덮임은 기존 규칙 하나로만 정해진다.
- 2026-11-29 · Q3 처음 키보드를 받을 모니터 → 마우스 포인터가 있는 모니터 · 사용자가 보고 있을 가능성이 가장 높다.
- 2026-11-29 · 상세의 세션 수(검증 A3) → 12개까지 보이고 나머지는 수로 · 한 화면에 스크롤 없이 들어가고, 키와 화면 단계를 늘리지 않는다.

## Outcome
- 2026-11-29T03:54:26.000Z · **Go with follow-ups**
- 이룬 것:
  - R1 panel header 의 `◎` 와 Settings 의 Show now 로, 기능이 꺼져 있어도 연다. 미리 보기를 대신한다.
  - R2·R10 포인터가 있는 모니터의 창이 키보드를 받고, 닫으면 직전 앱에 돌려준다.
  - R3·R9 `Enter`·`Esc`·닫기 버튼으로만 닫는다. 두 키는 Rust 가 받아 화면이 멈춰도 동작하고, `Esc` 에 0.5초 안에 답이 없으면 닫는다.
  - R4–R6 번호와 상세, task 고정. R7 세션별 상태와 요약(12개까지). R8 `f` 전체 화면과 페이지.
  - R11 잠김과 화면보호기 시작에 닫힌다. R12 키 안내·번호·닫기 버튼은 interactive 에만 있다.
- 검증: `run: 2026-11-29 12:51 · mode: fix · stale: no · audit: self` · tasks 19/19 · R-ids 12/12 · Quality bar 14/14 · 변형 24개 모두 검출 · companion vitest 414 · src-tauri 200 · 검증용 앱의 프로세스 안 입력(모니터 2개, task 3개)과 사용자의 최신 debug 빌드 확인("모두 됨"). peer audit 없음. baseline 실패(CLI 테스트 2건, contract format 2건)는 이 변경과 무관.
- 한계: 여러 페이지 넘기기는 테스트와 화면 측정으로 확인했다. release `tauri build` 는 작업한 Mac 에서 변경 전 코드도 같은 오류(`can't find crate for ctor_proc_macro`)로 실패해 CI 로 확인해야 한다(`cargo build --release` 는 성공).
- note: 응답 전의 두 번째 `Esc` 는 바로 닫는다. 첫 시험 실행에서 내용을 확인하지 못한 시스템 대화상자가 한 번 떴고, 화면 캡처를 뺀 실행에서는 없었다. 남아 있던 미리 보기 문구(`DESIGN.md`, `README.md`)는 signoff 에서 고쳤다.
- follow-ups:
  - 전역 단축키로 interactive dashboard 열기.
  - 목록을 읽는 동안(약 4초) "진행 중인 작업 없음" 과 0 으로 보이는 것을 읽는 중 표시로.
  - 세로 화면(1080×1920)에서 dashboard header 와 큰 링의 상태 알약이 잘리는 것.
  - README 의 dashboard 그림을 링 화면으로(COMP004 에서 이어짐).
