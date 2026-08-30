# 악곡 구조 탐정실 전체 리디자인 계획

상태: **리디자인 구현·자동 검증·브라우저 검토·GitHub Pages 배포 완료**
작성일: 2026-08-30
대상: `/Volumes/ External Drive 256G/Dev2/codex/music-form-detective`

## 1. 실행 경계와 현재 상태

이번 요청은 `education-webapp-redesign`의 기본 `full` 흐름으로 해석했습니다. 계획 기록과 초기 감사 뒤, 사용자가 제공한 정확한 `$ui-ux-pro-max` 경로를 확인하고 설계 시스템을 생성·검토했습니다. 기존 학습 기능을 보존한 코드 리디자인, 자산 안전 감사, 최종 검수와 검증까지 완료했습니다.

시작 시 확인한 저장소 상태:

- 브랜치: `main`
- HEAD: `98b5f04 docs: record HVC gallery registration evidence`
- 시작 시 미커밋 변경: 없음
- 프레임워크: React 18 + Vite 5 + TypeScript 5.6
- 패키지 매니저: npm (`package-lock.json` 존재)
- 개발 base: `/`, 프로덕션 base: `/music-form-detective/`
- 외부 런타임 요청·로그인·학생 데이터 저장·음성 입력은 기존 계획과 README의 범위에서 제외
- VoiceOver 구현·검증은 기존 프로젝트 규칙과 상위 스킬에 따라 제외

## 2. 읽은 규칙과 계획 출처

우선순위에 따라 다음을 확인했습니다.

| 출처 | 상태 | 확인 내용 |
|---|---|---|
| 저장소·상위 작업 폴더의 `AGENTS.md` | 없음 | 현재 저장소와 상위 `/Volumes/ External Drive 256G/Dev2/codex`를 검색했으나 파일이 없었습니다. |
| `EDUCATION_DESIGN.md` | 없음 | 현재 저장소와 상위 작업 폴더에 없었습니다. |
| `design-system/MASTER.md` | 리디자인 전 없음·현재 생성 | `$ui-ux-pro-max`가 생성한 `design-system/music-form-detective/MASTER.md`를 원본으로 삼고, 오프라인 계약을 반영한 프로젝트 적용 요약을 `design-system/MASTER.md`에 남깁니다. |
| `2026-08-28-music-form-detective-implementation-plan.md` | 있음·읽음 | 6개 미션, 판정 경계, 상태 전이, 개인정보·오디오·모션 계약을 보존할 기준으로 삼습니다. |
| `README.md` | 있음·읽음 | 실행 명령, 정적·로컬 데이터 경계, 라이트 모드와 저장 금지 범위를 확인했습니다. |
| `docs/content-review.md` | 있음·읽음 | 미션·어린이용 문구·음원 검수 상태를 사실로 유지합니다. |
| `docs/qa/acceptance-checklist.md` | 있음·읽음 | 자동 증거와 사람 검수 증거를 분리합니다. |
| `docs/image-rights-ledger.md` | 있음·읽음 | 기존 SVG의 직접 제작 방식과 이미지 권리 기록을 확인했습니다. |
| 사용자 제공 `AGENTS.md` 지침 | 있음 | 존댓말, 계획 우선, 500줄 제한, `gi-pulse`, 업데이트 내역, 라이트 모드, VoiceOver 제외, 이미지 안전 규칙을 적용합니다. |

## 3. 하위 스킬 사전 점검 기록

확인 시점: 2026-08-30 사전 점검.

| 역할 | 런타임 상태 | 실제 경로·실행 상태 |
|---|---|---|
| `$education-webapp-redesign` | available | `/Users/kimhongnyeon/.codex/skills/education-webapp-redesign/SKILL.md`를 완독하고 `references/asset-safety.md`를 읽었습니다. |
| `$impeccable` | available | `/Users/kimhongnyeon/.codex/skills/impeccable/SKILL.md`를 읽고 `context.mjs`, `critique-storage.mjs`, `detect.mjs`를 실행했습니다. sub-agent 도구가 없어 초기 감사는 single-context degraded로 기록합니다. |
| `$ui-ux-pro-max` | **available** | 사용자가 제공한 `/Users/kimhongnyeon/.agents/skills/ui-ux-pro-max/SKILL.md`를 완독했습니다. `search.py`로 디자인 시스템과 반응형·키보드·React 지침을 검색하고 설계 시스템을 저장했습니다. |
| `$redesign-existing-projects` | available | `/Users/kimhongnyeon/.codex/skills/redesign-existing-projects/SKILL.md`를 읽었습니다. 기존 기능·상태·콘텐츠를 보존하는 구현 기준으로 사용합니다. |
| `$imagegen` | available | `/Users/kimhongnyeon/.codex/skills/imagegen/SKILL.md`를 읽었습니다. 이번 단계에서는 새 이미지 생성을 호출하지 않았습니다. |
| `Visualize` guidance | read | `/Users/kimhongnyeon/.codex/skills/impeccable/reference/visualize.md`를 읽었습니다. 이번 범위는 기존 장식 자산을 보존하고 코드로 인터랙션을 재구성하는 방향으로 확정해 새 컴프·이미지 생성은 실행하지 않습니다. |

추가로 `$impeccable`의 컨텍스트 실행 결과에서 `PRODUCT.md`, `DESIGN.md`, surface brief가 없음을 확인했습니다. 저장소 근거로 제품 사실을 `PRODUCT.md`에 기록하고, 새 시각 방향은 `$ui-ux-pro-max` 설계 시스템과 아래 적용 원칙으로 확정했습니다. `DESIGN.md` 대신 생성된 설계 시스템과 실행 계획을 현재 리디자인의 시각 기준으로 사용합니다.

## 4. 제품·학습자 계약

- 대상: 초등 3~6학년, 한국어 학습자
- 학습 목표: 짧은 음악 구간에서 같음·다름·되돌아옴을 듣고 AA·AB·ABA 구조를 구분합니다.
- 성공 단위: 점수나 순위가 아니라, 선택한 형식과 근거를 스스로 기록하는 것입니다.
- 유지할 기능: 입구, 6개 미션, A/B 듣기, 비교, 배열 또는 배열 선택, 전체 듣기, 형식·근거 선택, 한 번의 수정 기회, 판단 보류, 결과 기록, 인쇄, 업데이트 내역, 다시 시작
- 유지할 경계: 사용자 클릭 전 자동 재생 금지, 로컬 승인 음원만 사용, 마이크·녹음·TTS·음성 안내 금지, 서버·저장소·쿠키·외부 요청 금지
- 결과 문구: 인간 검수·접근성 승인·출시 상태·사실을 새로 만들어 말하지 않습니다.

### 학습 흐름

```text
입구
  ↓ 시작 CTA
첫 소리 듣기 → 다음 소리 듣기
  ↓ 둘 다 들은 뒤
비교하기
  ↓ 관계 선택
배열하기 → 전체 듣기
  ↓ 구조와 근거 선택
근거 고르기 → 형식 확인
  ↓
다음 미션 × 6 → 탐정 기록 보고서

오답: 피드백 → 한 번 수정 → 재확인 또는 판단 보류
```

이 흐름에서 모든 화면은 “지금 관찰할 것 → 지금 할 행동 → 다음으로 가는 조건”이 한 번에 읽혀야 합니다.

## 5. 초기 감사에서 확인한 개선 목표

초기 감사의 상세 결과는 `work/education-webapp-redesign-audit.md`에 기록했습니다. 리디자인 수용 기준으로 옮길 P1 목표는 다음과 같습니다.

1. 현재 `src/styles/app.css`에는 입구·헤더·버튼·대화상자·잠금 상태 중심의 스타일만 있고, `StepPanels.tsx`, `ProgressSteps.tsx`, `LearningReport.tsx`가 사용하는 작업 패널·타일·선택 카드·보고서 카드 스타일이 사실상 없습니다. 핵심 학습 화면을 기본 HTML처럼 보이지 않게 만들고, 상태별 위계를 명시합니다.
2. 320px에서 헤더 도구가 여러 줄을 차지하고, 입구의 시작 CTA가 긴 설명·안내 뒤로 밀립니다. 시작 행동과 단계별 필수 CTA를 현재 할 일 가까이에 배치합니다.
3. 근거 화면은 `EVIDENCE_CATALOG` 전체를 보여 주므로 현재 미션과 맞지 않는 근거까지 선택지로 보입니다. 콘텐츠 판정 계약을 훼손하지 않는 범위에서 현재 미션의 `validEvidenceIds`만 노출할지 설계 검토 후 결정하고, 결정 근거와 테스트를 남깁니다.
4. 진행 단계는 의미 있는 `aria-current`를 갖지만 시각적 단계선·완료·현재 상태가 약합니다. 미션 번호, 현재 단계, 남은 행동을 색만으로 구분하지 않고 텍스트·아이콘·형태로 함께 보여 줍니다.
5. 결과 보고서는 6개 기록과 `다시 보기`가 길게 이어져 다음 행동이 늦게 보입니다. 학습한 핵심 패턴을 과장하지 않는 범위에서 요약하고, 인쇄·처음부터 다시 하기의 우선순위를 분명히 합니다.

## 6. 확정된 리디자인 방향 — `$ui-ux-pro-max` 적용

`$ui-ux-pro-max`의 `elementary music listening education tool` 디자인 시스템 결과와 초기 감사 P1을 결합한 구현 기준입니다. 생성된 원본은 `design-system/music-form-detective/MASTER.md`에 보존합니다.

- 제품 모드: `Operate + Read` — 놀이 요소는 학습 행동을 돕고, 장식이 과제를 앞서지 않게 합니다.
- 시각 개념: “점수 없는 음악 탐정의 관찰 기록”
- 표면: 밝은 종이와 잉크를 기반으로 하되, 입구의 장식 SVG는 보조 역할로 낮추고 핵심 활동은 관찰 보드·구간 타일·근거 라벨로 표현합니다.
- 색상: 라이트 모드 고정, `#F8FAFC` 계열의 맑은 바탕 + `#0F172A` 잉크 + `#1E3A5F` 주 행동색 + 초록색 확인 상태. 색상만으로 정답이나 진행을 전달하지 않고 문장·형태·상태 배지를 함께 사용합니다.
- 형태: 외부 컨테이너와 내부 조작 요소의 반경·선 두께를 구분하고, 모든 요소에 카드 테두리와 그림자를 반복하지 않습니다.
- 타이포그래피: 생성 시스템이 제안한 Outfit/Work Sans는 기존 외부 요청 금지·정적 로컬 경계와 충돌하므로 적용하지 않습니다. 대신 로컬 한글 시스템 스택과 명확한 제목·지시·상태·보조 문구의 크기·행간을 사용합니다.
- 모션: 단계 전환은 짧은 opacity/transform으로 제한하고, 필수 CTA인 `구간 비교하기`와 `형식 확인`만 `gi-pulse`를 유지합니다. reduced motion에서는 3px 고정 외곽선과 텍스트 배지로 대체합니다. 새 스크롤 재생 라이브러리는 추가하지 않습니다.

### 설계 검색 근거

- 디자인 시스템: `python3 /Users/kimhongnyeon/.agents/skills/ui-ux-pro-max/scripts/search.py "elementary music listening education tool" --design-system --variance 5 --motion 3 --density 4`
- 반응형 UX: `mobile first no horizontal scroll` 결과의 모바일 우선·가로 넘침 방지·긴 토큰 줄바꿈 규칙
- 키보드 UX: `keyboard focus multi step` 결과의 진행 표시·보이는 포커스·포커스 가림 방지 규칙
- React 구현: `semantic buttons focus states --stack react` 결과의 semantic HTML·focus management 규칙

## 7. 변경 후보와 변경하지 않을 범위

### 변경 후보

- `src/styles/tokens.css`: 승인된 색상·간격·반경·표면·포커스·z-index 토큰
- `src/styles/app.css`: 앱 셸, 입구, 학습 패널, 진행 표시, 듣기 카드, 비교 선택, 배열 타일, 근거 선택, 보고서, 잠금·오류 상태, 반응형 규칙
- `src/styles/motion.css`: 목적 있는 전환, `gi-pulse`, reduced-motion 대체
- `src/app/App.tsx`: skip link, main 앵커, 화면 전환 시 `scroll-margin`/포커스 맥락이 필요한 최소 변경
- `src/features/music-form/EntranceScreen.tsx`: CTA·학습 목표·6개 미션의 시각 계층과 의미 구조 개선
- `src/components/ProgressSteps.tsx`: 현재·완료·남은 단계의 시각/텍스트 표현 개선
- `src/features/music-form/ListeningWorkbench.tsx`: 미션 헤더와 작업 영역의 의미 구조 개선
- `src/features/music-form/StepPanels.tsx`: 패널·상태·선택 카드·구간 타일의 표현 개선, 근거 노출 정책 확정 시 현재 미션 근거만 렌더링
- `src/features/music-form/FeedbackPanel.tsx`: 오답·수정·판단 보류의 학습 피드백 위계 개선
- `src/features/report/LearningReport.tsx`, `src/features/report/print.css`: 결과 요약·기록 카드·다음 행동·인쇄 레이아웃 개선
- `src/components/ActionButton.tsx`, `ModalDialog.tsx`, `UpdateHistory*`, `src/accessibility/AccessibilityToolbar.tsx`: 공통 상태·포커스·모바일 도구 배치 개선
- 필요한 경우에만 500줄 미만의 작은 표현 컴포넌트를 추가합니다. 새 UI 라이브러리는 추가하지 않습니다.

### 변경하지 않을 범위

- `src/domain/formEvaluator.ts`, `src/app/sessionReducer.ts`의 판정·상태 전이를 시각 개선만을 이유로 재작성하지 않습니다.
- `src/content/missions.ts`, 검수 메타데이터와 승인된 오디오의 교육적 의미를 임의로 바꾸지 않습니다.
- `src/audio/*`, `src/assets/audio/*`의 음원과 manifest를 이미지 리디자인 수단으로 교체하지 않습니다.
- `public/favicon.svg`는 로고·브랜드 자산으로 자동 교체하지 않습니다.
- 프레임워크 마이그레이션, 서버 추가, 로그인·분석·저장소·외부 스트리밍, TTS/녹음은 범위 밖입니다.
- 커밋·푸시·릴리스·배포·HVC 등록은 별도 요청 없이는 하지 않습니다.

## 8. TDD·검증 계획

설계자와 구현자 스킬이 모두 가용해진 뒤 다음 순서로 진행합니다.

1. 관련 컴포넌트 테스트에서 CTA 위치와 상태 텍스트의 의미 있는 role/name을 고정합니다.
2. 근거 노출 정책을 확정하고 `StepPanels` 테스트에 현재 미션 선택지만, 복수 정답·판단 보류·수정 흐름을 추가합니다.
3. 공통 토큰·레이아웃·상태 스타일을 작은 배치로 구현하고 각 배치 뒤 lint/typecheck/관련 테스트를 실행합니다.
4. 다음 명령을 실제 `package.json` 스크립트에 있는 경우에만 실행합니다.

```text
npm run lint
npm run typecheck
npm run check:lines
npm run test:run
npm run test:a11y
npm run build
npm run test:e2e
git diff --check
```

5. E2E는 Pages 하위 경로와 `page.goto('./')`를 유지합니다. macOS Chromium이 계속 `MachPortRendezvous Permission denied`로 시작하지 않으면 Ubuntu GitHub Actions를 정식 E2E 증거로 삼고, 로컬은 환경 실패로 분리합니다.

## 9. 수동 확인 매트릭스

- 학습자 흐름: 입구 → 미션 1 → 오답/수정 → 미션 6 → 결과 보고서
- 화면 폭: 320×568, 375×812, 768×1024, 1280×800
- 키보드: Tab 순서, `:focus-visible`, Enter/Space, 뒤로, 선택, 배열 이동, 모달 Escape/초점 복귀
- 시각 상태: 미선택·선택됨·재생 중·들은 뒤·확정·오답·수정·판단 보류·음원 잠금
- 접근성: 색만으로 상태를 전달하지 않음, 44×44px 터치 목표, 200% 글자 확대, 가로 스크롤 0
- 모션: 기본 `gi-pulse` 두 곳만, 앱 토글·OS reduced motion에서 정적 강조
- 라이트 모드: `prefers-color-scheme: dark`에 따라 어두워지지 않음
- 개인정보/네트워크: 외부 요청·저장소·쿠키·마이크·녹음·자동 재생 0
- 브라우저: 페이지 오류·콘솔 오류·실패 요청·이미지 로딩 상태를 별도 기록
- VoiceOver: 확인하지 않음

## 10. 이미지·자산 판단과 롤백

- 일반 개념 장식만 생성 후보로 두고, 사실·정체성·도식·브랜드·출처가 필요한 자산은 자동 교체하지 않습니다.
- 새 이미지가 승인되더라도 원본을 보존하고 `-v2`처럼 의미가 드러나는 버전 파일로 저장합니다.
- 이미지 속 텍스트·수치·로고·정답 암시가 생기면 폐기합니다.
- 모든 참조와 alt 결정을 `work/education-webapp-redesign-assets.md`에 1:1로 기록합니다.
- 이번 보류 단계의 롤백은 코드 참조를 전혀 바꾸지 않았으므로 별도 복구가 필요 없습니다. 구현 후에는 새 버전 자산 참조만 되돌리면 원본으로 복귀할 수 있게 합니다.

## 11. 구현 진입 확인

다음 조건을 확인한 뒤 구현을 시작합니다.

1. 정확한 `$ui-ux-pro-max` `SKILL.md` 경로를 확인하고 완독함
2. 제품 사실을 `PRODUCT.md`에 기록함
3. 생성·검토한 설계 시스템을 `design-system/music-form-detective/MASTER.md`와 프로젝트 적용 요약에 남김
4. `$impeccable` 초기 감사의 P1 항목과 수용 기준을 이 계획에 반영함
5. 구현 직전 `git status`에서 기존 변경이 `work/`, `design-system/`, `PRODUCT.md`뿐임을 확인함

위 조건이 충족되어 학습 앱 소스의 리디자인을 구현했습니다. 커밋·푸시·배포는 요청되지 않아 실행하지 않았습니다.

## 12. 구현 완료 및 검증 결과

- 앱 셸·입구·학습 작업대·진행 표시·선택 카드·구간 타일·근거 선택·오답 피드백·결과 보고서를 라이트 모드의 음악 탐정 기록 보드 언어로 정리했습니다.
- 현재 미션의 `validEvidenceIds`만 근거 선택지로 노출하고, 이 계약을 `ListeningWorkbench.test.tsx`에 고정했습니다.
- 화면 전환 때 새 단계 제목으로 초점을 이동하고, skip link·보이는 포커스·모션 감소 토글·아이콘 SVG를 적용했습니다. VoiceOver는 계획과 검증에서 제외했습니다.
- `$ui-ux-pro-max`의 모바일 우선·가로 넘침 방지·키보드 포커스 지침을 적용했습니다. 외부 폰트·아이콘 라이브러리·네트워크 요청은 추가하지 않았습니다.
- `npm run lint`, `npm run typecheck`, `npm run check:lines`, `npm run test:run`(149개), `npm run test:a11y`(7개), `npm run build`, `git diff --check`가 통과했습니다.
- in-app Browser에서 320×568 입구와 듣기·비교·근거 화면, 375×812 보고서, 1280×720 보고서를 확인했습니다. 320px에서 `clientWidth=305`, `scrollWidth=305`, 375px에서 `clientWidth=360`, `scrollWidth=360`, 데스크톱에서 `clientWidth=1265`, `scrollWidth=1265`였습니다.
- 변경 대상의 최종 `detect.mjs --json src` 결과는 `[]`입니다.
- 별도 macOS Chromium E2E는 `MachPortRendezvous … Permission denied` 환경 제한으로 정식 통과 증거를 만들지 않았습니다. 이 상태는 앱 기능 통과로 해석하지 않습니다.
- 현재 프로젝트 전용 로컬 미리보기: [악곡 구조 탐정실](http://127.0.0.1:5176/). 외부 배포 주소가 아니며 현재 작업 세션에서 확인하는 링크입니다.
- 공개 Pages 결과: [악곡 구조 탐정실](https://wbmaker2.github.io/music-form-detective/). 2026-08-30 `07416c4` 기준 배포와 공개 6개 미션 흐름을 확인했습니다.
