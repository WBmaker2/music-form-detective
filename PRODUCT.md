# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

주 사용자는 초등학교 3~6학년 한국어 학습자입니다. 교실 또는 개인 브라우저에서 짧은 음악 구간을 직접 듣고, 들은 내용을 근거와 함께 기록합니다.

## Product Purpose

`악곡 구조 탐정실`은 음악의 짧은 구간을 듣고 같음·다름·되돌아옴을 관찰하여 AA·AB·ABA 형식을 구분하도록 돕습니다. 성공은 점수나 순위가 아니라, 각 미션에서 선택한 형식과 관찰 근거를 남기는 것입니다.

## Positioning

음악을 먼저 듣고, 비교하고, 근거를 고른 뒤 형식을 확인하는 증거 중심의 짧은 학습 흐름을 제공합니다. 결과를 경쟁 점수로 환산하지 않고 학습자가 자신의 판단 과정을 다시 보게 합니다.

## Operating Context

승인된 로컬 음원을 사용자가 버튼으로 직접 재생하며, 입구에서 시작해 6개 미션을 순서대로 수행합니다. 학습자는 듣기·비교·배열·근거 선택·피드백·결과 기록을 하나의 세로 흐름에서 경험합니다.

## Capabilities and Constraints

- 6개 미션에서 A/B 듣기, 구간 비교, 배열 또는 배열 선택, 전체 듣기, 형식·근거 선택, 한 번의 수정, 판단 보류를 지원합니다.
- 정답 판정과 상태 전이는 기존 `src/domain/formEvaluator.ts` 및 `src/app/sessionReducer.ts` 계약을 유지합니다.
- 승인된 로컬 오디오만 사용하며 사용자 클릭 전 자동 재생을 하지 않습니다.
- 서버, 로그인, 학생 데이터 저장, 쿠키, 외부 런타임 요청, 마이크, 녹음, TTS·학생 대상 음성 안내를 추가하지 않습니다.
- 라이트 모드를 유지하고, 키보드 포커스·큰 글자·축소 모션을 지원합니다.
- `VoiceOver` 구현 및 검증은 프로젝트 범위에서 제외합니다.

## Brand Commitments

- 제품명: `악곡 구조 탐정실`
- 언어: 초등 학습자가 읽을 수 있는 짧고 솔직한 한국어
- 기존 탐정 책상 SVG, 파비콘, 승인된 오디오 파일명과 출처 장부를 보존합니다.
- 화면에 작은 `업데이트 내역` 진입점을 유지합니다.

## Evidence on Hand

- 기존 기능 계획: `2026-08-28-music-form-detective-implementation-plan.md`
- 콘텐츠·음원 검수 기록: `docs/content-review.md`, `docs/audio-rights-ledger.md`
- 이미지 권리 기록: `docs/image-rights-ledger.md`
- 보존할 장식 자산: `src/assets/generated/music-detective-desk.svg`
- 보존할 음원과 manifest: `src/assets/audio/`

## Product Principles

1. 먼저 듣고 나서 판단합니다.
2. 색보다 문장과 형태로 상태를 알려 줍니다.
3. 틀림은 한 번 고쳐 볼 수 있는 관찰 기회로 안내합니다.
4. 기록은 점수 대신 학습자가 실제로 고른 내용만 보여 줍니다.
5. 장식은 음악을 듣고 구조를 찾는 행동을 방해하지 않습니다.

## Accessibility & Inclusion

키보드로 전체 흐름을 조작할 수 있어야 하며, 모든 조작 요소에는 보이는 포커스와 충분한 터치 영역이 필요합니다. 좁은 화면과 큰 글자에서도 가로 스크롤 없이 핵심 행동이 읽혀야 합니다. `prefers-reduced-motion`과 앱의 동작 줄이기 도구를 존중합니다.
