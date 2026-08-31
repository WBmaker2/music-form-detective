# 악곡 구조 탐정실 학습자 UX 점검·개선 계획

상태: **계획·구현·검증 완료**
작성일: 2026-08-31
대상: `/Volumes/ External Drive 256G/Dev2/codex/music-form-detective`
모드: `full`

## 1. 규칙과 범위

- 제품 규칙은 `README.md`, `PRODUCT.md`, `docs/content-review.md`, 기존 `work/education-webapp-redesign-plan.md`와 사용자 제공 `AGENTS.md` 지침을 따른다.
- 기존 React 18 + Vite + TypeScript 스택, 여섯 미션, 판정·상태 전이 계약, 로컬 승인 음원, 라이트 모드, 브라우저 메모리 전용 기록을 보존한다.
- 서버·로그인·학생 데이터 저장·쿠키·외부 런타임 요청·마이크·녹음·TTS·학생 대상 음성 안내를 추가하지 않는다.
- VoiceOver 구현 및 검증은 범위에서 제외한다. 키보드·의미 있는 DOM·보이는 포커스·자동 접근성 검사는 유지한다.
- 각 단계에서 꼭 눌러야 하는 CTA의 기존 `gi-pulse` 강조를 유지하고, `prefers-reduced-motion`에서는 정적 외곽선으로 대체한다.
- 실제 학생 연구가 아니라 렌더링된 화면과 관찰 가능한 행동을 사용하는 simulated learner panel 결과로 기록한다.
- 커밋·푸시·배포·HVC 등록은 이번 요청 범위에 포함하지 않는다.

## 2. Stage 0와 전문 경로

부트스트랩 보고서: `work/elementary-webapp-ux-bootstrap.md`
Stage 0 상태: `ready`
선택 경로: `design-system` (현재 턴에 `ui-ux-pro-max`는 filesystem-only)

```text
route=design-system
observed-statuses=ui-ux-pro-max:filesystem-only, design-system:runtime-available, impeccable:runtime-available, product-design:audit:missing-optional, design-review:runtime-available, qa:runtime-available, browser:control-in-app-browser:runtime-available, redesign-existing-projects:runtime-available, frontend-skill:runtime-available, imagegen:runtime-available, game-studio:game-studio:missing-optional, build-web-data-visualization:data-visualization:missing-optional, game-studio:game-playtest:missing-optional
action=continue
fallback-reason=ui-ux-pro-max is filesystem-only in this turn, so design-system is the first runtime-available UI route.
```

`design-system`의 primitive → semantic → component token 원칙을 현재 `tokens.css`와 기존 프로젝트 설계 문서에 대조한다. 외부 폰트·새 아이콘 라이브러리·새 엔진은 추가하지 않는다. `redesign-existing-projects` 원칙에 따라 기존 기능을 먼저 보존하고 필요한 학습자 마찰만 고친다.

## 3. 학습자와 검증 패널

- 주 페르소나: 초등 3–4학년 준호(8–10세). 짧은 설명과 한 단계 조건을 읽고 바로 누르며, 오답 뒤 다른 방법을 시도한다.
- 가드레일: 초등 5–6학년 서윤(근거·용어·기록 의미 확인), 좁은 화면의 초3–4 학습자(버튼과 긴 문장 확인).
- 기본 viewport: `320×800`, `375×812`, `1280×900`.
- 핵심 관찰: 입구 첫 행동, 미션 단계 전이, 오답·수정, 보고서 복습·다음 행동, 새로고침·뒤로가기, 빈 선택, 오디오 오류, 빠른 연속 클릭.
- 패널은 실제 학생 표본이 아니며, “학생들이 승인했다”거나 사용자 연구 결과로 보고하지 않는다.

## 4. 기준선과 우선 이슈

기존 리디자인 문서와 공개 Pages를 기준으로 삼고, 동일한 시작 상태와 행동 순서로 수정 후 재검증한다.

### EDU-UX-001 — 오답 뒤 회복 CTA가 포커스·viewport 밖으로 밀림

- 심각도: `P2` — 학습은 가능하지만 반복적인 회복 마찰이 있다.
- 경로/상태: 입구 → 미션 1 → 듣기·비교·배열·근거 → 잘못된 형식 확인, `320×800`.
- 현재 관찰: 오류 피드백은 표시되지만 포커스가 `형식 확인`에 남고, `한 번 다시 고칠래요`가 화면 아래로 밀린다. 학습자는 피드백을 읽고도 다음 회복 행동을 찾기 위해 추가 스크롤해야 한다.
- 원인 가설: 피드백이 동적으로 삽입될 때 상태 제목이나 회복 CTA로 포커스를 이동시키는 계약이 없다.
- 제안: 실패한 시도 직후 피드백 제목을 `tabIndex={-1}`로 포커스하고 `scrollIntoView`하여 오류 설명과 한 번의 회복 행동을 같은 viewport 흐름에 둔다. 정답을 노출하거나 reducer 계약을 바꾸지 않는다.
- 수용 기준: 오답 제출 뒤 피드백 제목이 포커스를 받고, 키보드 `Tab`으로 회복 CTA에 도달하며, 320px에서 CTA가 가려지지 않는다. 수정 후 기존 한 번 수정·판단 보류 경로가 보존된다.

### EDU-UX-002 — 보고서 복습 버튼의 접근 이름이 모두 동일함

- 심각도: `P2` — 마우스 사용자는 카드 위치로 구분하지만 키보드·보조기술 사용자는 여섯 미션 중 대상을 알기 어렵다.
- 경로/상태: 여섯 미션 완료 → `탐정 기록 보고서`.
- 현재 관찰: 여섯 버튼이 모두 보이는 글자 `다시 보기`와 동일한 접근 이름을 가진다.
- 원인 가설: 반복 UI의 visible label만 있고 미션 맥락을 `aria-label`에 연결하지 않았다.
- 제안: visible label은 유지하고 `미션 번호 + 미션 이름 + 다시 보기`를 접근 이름으로 제공한다. `aria-expanded` 상태와 카드의 배열·근거 내용은 유지한다.
- 수용 기준: 여섯 버튼의 접근 이름이 서로 다르고 어떤 미션을 여는지 설명한다. 기존 첫 카드 열기·인쇄·처음부터 다시 하기 동작은 유지된다.

### EDU-UX-003 — 선택형 배열 단계의 다음 버튼이 실제 전이와 다름

- 심각도: `P2` — 학습은 가능하지만 버튼 결과를 잘못 예측하고 같은 이름의 버튼을 한 번 더 찾아야 한다.
- 경로/상태: 미션 5 또는 6 → 배열 선택 → 배열 선택 완료 직후.
- 현재 관찰: 선택형 `OrderPanel`의 다음 버튼 이름은 `근거 고르기`지만 reducer 전이는 `PLAY_ALL`로 간다. 실제로는 `전체 듣기` 단계이며, 그 단계에서 다시 `근거 고르기`를 눌러야 한다.
- 원인 가설: 공통 `GO_NEXT` 단계 순서는 보존했지만 선택형 배열 패널의 `nextLabel`이 다음 실제 단계가 아니라 한 단계 뒤 행동을 가리킨다.
- 제안: 선택형 배열 패널의 다음 이름을 `전체 듣기`로 맞춘다. 전체 듣기 패널의 `근거 고르기`는 유지하고, 학습 의미·reducer 전이는 바꾸지 않는다.
- 수용 기준: 배열을 고른 뒤 버튼 결과가 `전체 듣기` 단계와 일치하고, 이후 `근거 고르기` 한 번으로 근거 단계에 도달한다. 기존 6개 미션 완료 경로와 키보드 경로를 갱신해 검증한다.

## 5. 문구 감사

후보 수집: `work/elementary-webapp-ux-language-candidates.md`
수동 장부: `work/elementary-webapp-ux-language-audit.md`

상태별로 입구·지시·선택·힌트·정답·오답·빈 입력·잠금 오류·완료·다음 행동·`aria-label`을 분류한다. `형식`, `근거`, `배열`, `판단 보류` 같은 교과·활동 용어는 뜻을 보존하며, 한 번의 probe 실패만으로 자동 단순화하지 않는다. 이번 기준선에서 회복 문구는 학습 의도를 보존하므로, 피드백 포커스 개선과 함께 동일 상태에서 재진술·결과 예측·회복 행동 probe를 수행한다.

## 6. 시뮬레이션·시각자료 결정

- 결정 장부: `work/elementary-webapp-ux-simulation-decision.md`
- 예상 결정: `not-needed`.
- 근거: 이 앱의 학습 루프는 정적·결정적 로컬 오디오를 듣고 같은/다른/돌아옴을 비교하여 배열·근거를 고르는 단계형 활동이다. 변수 조작에 따른 연속적인 모델 변화나 공간 탐색이 핵심이 아니며, 기존 DOM·CSS·SVG·버튼 오디오가 예측 → 관찰 → 설명 → 재시도에 충분하다.
- 따라서 Canvas/WebGL, 게임 엔진, 데이터 시각화 전문 경로를 추가하지 않는다. `pause`·`step`은 시간 변화형 모델이 아니므로 N/A로 기록한다.
- 기존 `src/assets/generated/music-detective-desk.svg`는 장식·맥락 자산으로 보존한다. 새 이미지가 학습 수치·정답·사실을 대신하지 않으며, 새 이미지 생성은 기준선에서 추가 교육적 필요가 확인될 때만 검토한다.

## 7. TDD와 구현 순서

1. `LearningReport.test.tsx`에 미션별 복습 버튼 접근 이름 회귀 테스트를 먼저 추가한다.
2. `ListeningWorkbench.test.tsx` 또는 `FeedbackPanel` 테스트에 오답 직후 피드백 제목 포커스와 회복 CTA 도달 조건을 고정한다.
3. `ListeningWorkbench.test.tsx`와 E2E 흐름에 선택형 배열의 `전체 듣기` 전이를 고정한다.
4. `FeedbackPanel`의 제목 ref와 `ListeningWorkbench`의 실패 시점 focus/scroll을 작은 변경으로 구현한다.
5. 보고서 버튼에 미션 맥락 접근 이름을 추가하고 선택형 배열 CTA 문구·`updateHistory.ts`를 갱신한다.
6. 기존 판정·reducer·콘텐츠·오디오 파일은 수정하지 않는다.
7. 관련 테스트 후 전체 lint/typecheck/line/build/unit/a11y 검사를 실행한다.
8. in-app Browser에서 동일한 오답·완료 시나리오를 `320/375/1280px`로 재검증하고, 콘솔·요청·가로 넘침·reduced motion·핵심 CTA·키보드 의미를 기록한다. VoiceOver는 실행하지 않는다.

## 8. 완료 게이트

- P0 0개, 해결되지 않은 P1 0개.
- 학습자 텍스트 감사 장부와 시뮬레이션 결정·테스트 장부가 있다.
- 핵심 경로를 시작·완료하고 자연스러운 오답 뒤 스스로 회복한다.
- 보고서에서 복습 대상과 다음 행동이 분명하다.
- 320px에서 핵심 CTA 가림·가로 넘침이 없고, reduced motion에서 펄스가 정적 강조로 바뀐다.
- 자동 검사와 브라우저 증거를 분리하여 보고한다. 미실행 항목은 `not run` 또는 `blocked`로 남긴다.
- 이 계획 단계에는 커밋·푸시·배포를 포함하지 않는다.
