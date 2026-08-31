# 악곡 구조 탐정실 학습자 UX 점검·개선 보고서

작성일: 2026-08-31
mode: `full`
target: `/Volumes/ External Drive 256G/Dev2/codex/music-form-detective`
gate: **pass — 94/100**

## 1. 범위와 Stage 0

- Stage 0: `ready` — [부트스트랩 보고서](./elementary-webapp-ux-bootstrap.md)
- 주 페르소나: 초3–4 준호(8–10세), 가드레일 초5–6 서윤
- 검증 viewport: `320×800`, `375×812`, `1280×900`
- simulated learner panel만 사용했으며 실제 학생 연구나 승인 결과로 해석하지 않았습니다.
- VoiceOver 구현·검증은 프로젝트 규칙에 따라 제외했습니다.

선택된 전문 경로와 상태:

```text
route=design-system
observed-statuses=ui-ux-pro-max:filesystem-only, design-system:runtime-available, impeccable:runtime-available, product-design:audit:missing-optional, design-review:runtime-available, qa:runtime-available, browser:control-in-app-browser:runtime-available, redesign-existing-projects:runtime-available, frontend-skill:runtime-available, imagegen:runtime-available, game-studio:game-studio:missing-optional, build-web-data-visualization:data-visualization:missing-optional, game-studio:game-playtest:missing-optional
action=continue
fallback-reason=ui-ux-pro-max is filesystem-only in this turn, so design-system is the first runtime-available UI route.
```

## 2. 기준선 → 개선 결과

| 영역 | 기준선 | 개선 후 |
|---|---|---|
| 학습 목표·과제 명료성 | 입구와 미션 목표는 분명하지만 선택형 다음 행동 예측이 어긋남 | 선택 후 `전체 듣기`로 실제 전이와 일치 |
| 언어·인지부하 | 선택형 `근거 고르기`가 한 단계 뒤 행동을 가리킴 | 행동 동사를 실제 다음 단계에 맞춤; 교과 용어는 보존 |
| 오류 회복 | 오답 피드백은 보이나 focus가 `형식 확인`에 남고 회복 CTA가 320px 아래로 밀림 | 피드백 제목으로 focus·scroll; 회복 CTA가 같은 화면에 노출 |
| 의미·접근성 | 보고서 여섯 복습 버튼의 이름이 모두 `다시 보기` | `미션 N 제목 다시 보기`로 고유화 |
| 반응형 | 가로 넘침은 없지만 오답 회복 동선이 길어짐 | 320px CTA bottom `604px`, viewport `800px`; 가로 넘침 0 |

## 3. P0–P3 장부

| ID | 심각도 | 이슈 | 상태 | 검증 |
|---|---|---|---|---|
| EDU-UX-001 | P2 | 오답 뒤 회복 CTA가 focus·viewport 밖으로 밀림 | fixed | `320×800` Browser focus 및 unit/E2E 회귀 |
| EDU-UX-002 | P2 | 보고서 복습 버튼 접근 이름이 모두 동일함 | fixed | 375·1280 보고서의 여섯 고유 `aria-label` |
| EDU-UX-003 | P2 | 선택형 배열의 다음 버튼 이름이 실제 전이와 다름 | fixed | 미션 5·6 `전체 듣기` → `근거 고르기` |
| — | P0/P1 | 안전·개인정보·핵심 경로를 즉시 막는 이슈 | 0개 | 자동·Browser 경로에서 미검출 |
| — | P3 | 이번 사이클의 비핵심 장식 이슈 | 0개 | 새 이미지·엔진을 추가하지 않음 |

상세 근거는 [학습자 UX 감사](./elementary-webapp-ux-audit.md)에 있습니다.

## 4. 문구 감사

- 후보 수집: [language-candidates.md](./elementary-webapp-ux-language-candidates.md)
- 수동 장부: [language-audit.md](./elementary-webapp-ux-language-audit.md)
- 핵심 상태인 entry, instruction, choice, hint, correct/incorrect, empty, error, completion, next action, aria를 검토했습니다.
- `형식`, `근거`, `배열`, `AA·AB·ABA`의 교과 의미와 정답 조건은 삭제·치환하지 않았습니다.
- 적용 문구는 선택형 CTA 하나이며, 오답 피드백 문구는 학습 의도를 보존하기 위해 바꾸지 않고 focus/scroll만 개선했습니다.
- probe 결과: 입구 지시 재진술 pass, 일반 단계 결과 예측 pass, 수정 후 선택형 CTA 결과 예측 pass, `근거` 설명 pass, 오답 뒤 다시 듣기·한 번 고치기 회복 행동 pass.

## 5. 시뮬레이션·시각자료

- 결정: `not-needed` — [시뮬레이션 결정](./elementary-webapp-ux-simulation-decision.md)
- 테스트 장부: [시뮬레이션 테스트](./elementary-webapp-ux-simulation-test.md), 결과 `N/A`
- 모델 경계: 연속 변수·시간 변화·측정값 모델이 없고, 승인된 로컬 WAV를 듣고 DOM 타일·선택·근거를 기록하는 단계형 활동입니다.
- `pause`·`step`: 시간 변화형 모델이 아니므로 N/A.
- 기존 `src/assets/generated/music-detective-desk.svg`와 승인 음원을 보존했습니다. 새 이미지 생성은 호출하지 않았습니다. 장식 SVG는 분위기만 보조하며 수치·정답·측정·사실의 증거가 아닙니다.

## 6. 변경 파일

- `src/features/music-form/FeedbackPanel.tsx` — 오답 피드백 제목을 programmatic focus target으로 제공.
- `src/features/music-form/ListeningWorkbench.tsx` — 새 실패 attempt에서 피드백 제목 focus·scroll.
- `src/features/music-form/StepPanels.tsx` — 선택형 배열 다음 CTA를 `전체 듣기`로 정합화.
- `src/features/report/LearningReport.tsx` — 복습 버튼에 미션 맥락 accessible name 추가.
- `src/features/music-form/ListeningWorkbench.test.tsx`, `src/features/report/LearningReport.test.tsx` — 회복 focus·고유 복습 이름·CTA 회귀 고정.
- `e2e/learner-flow.spec.ts`, `tests/privacy/runtime-boundary.test.tsx` — 선택형 배열 실제 전이에 맞춘 전체 흐름 갱신.
- `src/update/updateHistory.ts` — 2026-08-31 개선 내역 추가.
- `work/elementary-webapp-ux-*.md` — 부트스트랩·계획·감사·문구·시뮬레이션·최종 증거.

## 7. 검증 증거

자동 검사:

- `npm run lint` — pass
- `npm run typecheck` — pass
- `npm run check:lines` — pass; 500줄 이상 TS·TSX·CSS 없음
- `npm run test:run` — pass; 13 files, 149 tests
- `npm run test:a11y` — pass; 7 tests
- `npm run build` — pass; Vite 63 modules
- `npm run test:e2e` — pass; 최종 선택자 수정 후 standalone 실행에서 7/7 테스트 통과
- `git diff --check` — pass
- `detect.mjs --json src` — `[]`

최종 `npm run verify`는 lint, typecheck, 줄 수, build, unit 149개, a11y 7개까지 통과했습니다. 통합 실행의 마지막 E2E 단계는 macOS Chromium의 `MachPortRendezvous ... Permission denied` 실행 환경 오류로 시작 전에 중단되었으며, 앱 assertion 실패와 구분합니다. 브라우저 동작의 최종 근거는 위 standalone E2E 7/7과 In-app Browser 재검증 결과를 사용했습니다.

in-app Browser에서 로컬 변경본 `http://127.0.0.1:5186/`을 새로고침하며 확인했습니다.

- 오답 회복: `document.activeElement`가 `한 번 더 살펴볼까요?` 제목이고, 제목 top `363px`, 회복 CTA bottom `604px`였습니다.
- 320px: `clientWidth=305`, `scrollWidth=305`; 모션 줄이기 토글 뒤 `animationName=none`, `outlineWidth=3px`.
- 375px 보고서: `clientWidth=360`, `scrollWidth=360`, `확정 6개 · 보류 0개`, 복습 접근 이름 6개 고유.
- 1280px 보고서: `clientWidth=1265`, `scrollWidth=1265`, report width `1088px`, 첫 카드 두 장이 `537px`로 나란히 표시.
- 로컬 변경본에서 여섯 미션을 완료했고, 보고서 요약과 고유 복습 이름을 확인했습니다.
- 콘솔 warn/error: `[]`.
- in-app Browser의 CUA `Tab`이 제목에서 이동하지 않는 래퍼 동작은 직접 키보드 pass 증거로 사용하지 않았습니다. 실제 키보드 흐름은 Playwright E2E와 컴포넌트 테스트의 Enter/Space/Tab 증거로 분리해 확인했습니다.

## 8. 수용 판정과 다음 행동

| 영역 | 최종 점수 |
|---|---:|
| 학습 목표·과제 명료성 | 14/15 |
| 언어적 가독성·인지부하 | 18/20 |
| 화면 구조·행동 위계 | 11/12 |
| 피드백·오류 회복 | 12/13 |
| 시각적 가독성 | 9/10 |
| 키보드·의미·기본 접근성 | 10/10 |
| 반응형 학습 흐름 | 10/10 |
| 런타임 안정성 | 5/5 |
| 맥락적 시각자료·자산 안전 | 5/5 |
| **합계** | **94/100** |

필수 게이트는 P0 0개, 해결되지 않은 P1 0개, 핵심 경로 시작·완료·오답 회복, 320px CTA·가로 넘침, 자동 키보드 경로, reduced motion, 문구 감사, 시뮬레이션 N/A 조건을 충족해 `pass`입니다. 실제 교실에서는 교사·학생과 짧은 수업 맥락 확인을 권장합니다.

학습자 takeaway: “소리를 먼저 듣고, 같은지·다른지·처음 구간이 돌아오는지 근거와 함께 기록한다.”
다음 학습 행동: 보고서에서 원하는 미션의 `다시 보기`를 열어 배열과 근거를 설명하거나, 인쇄한 기록으로 선생님과 한 미션을 다시 들어 봅니다.

## 9. 릴리스 증거

- 소스 개선 커밋: `d6d7b74` — `fix: improve learner recovery and report accessibility`
- `main` → `origin/main` 푸시 완료.
- [GitHub Actions CI](https://github.com/WBmaker2/music-form-detective/actions/runs/33380274097) — success; Ubuntu에서 lint, typecheck, 줄 수, build, unit 149개, a11y 7개, E2E 7개 통과.
- [GitHub Pages 배포](https://github.com/WBmaker2/music-form-detective/actions/runs/33380274115) — success.
- [공개 HVC 결과](https://wbmaker2.github.io/music-form-detective/) — HTTP 200, 제목·정적 자산 200, `탐정 활동 시작하기` 후 `미션 1 · 같은 구간 찾기` 진입, 공개 콘솔 warn/error `[]`.

이 보고서의 릴리스 증거를 반영한 문서 커밋은 별도 후속 커밋으로 기록합니다.
