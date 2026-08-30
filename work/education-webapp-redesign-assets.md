# 악곡 구조 탐정실 이미지·자산 감사

감사일: 2026-08-30
상태: **원본 유지 / 자산 안전 감사 완료**

이 기록은 `education-webapp-redesign`의 `references/asset-safety.md` 기준으로 작성했습니다. 이미지 자산을 `public`, `src/assets`, JSX/TSX import, CSS URL, `srcset`, preload까지 검색했습니다. 현재 앱에는 외부 이미지 핫링크, CSS `url()`, `srcset`, preload가 없습니다.

## 자산 대장

| 원본 | 사용 화면·역할 | 판정 | 새 파일 | 이유 | 접근성 | 상태 | 롤백 |
|---|---|---|---|---|---|---|---|
| `src/assets/generated/music-detective-desk.svg` | `src/features/music-form/EntranceScreen.tsx:2,16-23` 입구의 음악 탐정 책상 장식 | 일반 개념 장식이지만 현재 품질·비율이 기능을 막는 증거는 없음. 자동 교체하지 않음 | 없음 | 800×450 비율이 렌더 크기에 맞고, 정답·실제 인물·기관·수치·브랜드를 전달하지 않습니다. 현재는 핵심 활동 화면보다 입구에서만 보이는 보조 자산입니다. | `alt=""`, `aria-hidden="true"` 유지. 장식이며 학습 정보의 대체 수단으로 사용하지 않음 | 직접 작성 SVG 확인, 권리 장부(`docs/image-rights-ledger.md`)와 일치, human review pending | 새 자산이 승인될 경우 import만 `music-detective-desk-v2.*`로 되돌리면 원본 사용 가능 |
| `public/favicon.svg` | `index.html:11` 브라우저 탭의 브랜드 아이콘 | 자동 교체 금지 — 로고/브랜드 자산 | 없음 | 브랜드·식별 자산이며 리디자인 요청만으로 새 로고를 생성할 근거가 없습니다. | 문서 아이콘으로 대체 텍스트를 추가하지 않음 | 유지 | `index.html`의 기존 `/favicon.svg` 참조 유지 |
| `src/assets/audio/a1.wav`, `b1.wav`, `a2.wav`, `b2.wav`, `a3.wav`, `b3.wav` | 듣기·비교·배열·전체 듣기의 승인된 로컬 학습 자산 | 이미지 감사 밖의 교육 음원. 유지 | 없음 | 음악 교사 청취 승인과 SHA-256 manifest가 별도 장부에 기록되어 있습니다. 시각 리디자인을 이유로 교체하지 않습니다. | 시각 alt 없음. 버튼의 어린이용 상태 문구로 사용 | 유지, `docs/audio-rights-ledger.md`와 manifest 대조 대상 | 코드 import와 manifest를 원본 파일명으로 복귀 |

## 참조 검색 결과

- 이미지 참조: `EntranceScreen.tsx`의 SVG import 1건, `index.html`의 favicon 1건
- CSS 배경 이미지: 없음
- `srcset`: 없음
- preload 이미지: 없음
- 외부 이미지 URL: 없음
- 오디오 import: `src/audio/clipAssets.ts`에서 6개 WAV

## 생성·교체 결정

이번 실행에서는 `$imagegen`을 호출해 새 이미지를 만들지 않았습니다. `$ui-ux-pro-max` 설계 시스템을 먼저 적용한 뒤에도 현재 SVG의 800×450 비율·장식 역할·접근성 처리가 입구 리디자인에 충분했고, 새 이미지가 학습 과제를 더 명확하게 만든다는 근거가 없었기 때문입니다. 원본을 덮어쓰거나 장식을 늘리지 않고 기존 자산을 보존했습니다.

새 장식이 이후 실제로 필요하다고 판단되면 대상 학년(초등 3~6학년), 입구 학습 역할(음악 구간 관찰을 소개하는 보조 이미지), 800×450 내외의 구도, 밝은 라이트 모드, 텍스트·수치·로고·정답 단서 제외를 프롬프트에 명시합니다. 생성 결과에 읽을 수 있는 글자나 사실처럼 보이는 라벨이 있으면 폐기합니다.

## 사람 검토 대기

- 입구 장식이 현재 개념과 편향 없이 맞는지: 이번 브라우저 검토에서는 장식으로만 표시되고 CTA·목표를 가리지 않음을 확인했으며, 실제 태블릿 확인은 `human review required`
- 새 생성 자산이 필요하다는 설계자 판단과 사용자 승인: 현재는 불필요하다고 판단해 생성하지 않음
- 실제 태블릿에서 SVG가 작은 화면의 CTA·학습 목표를 가리지 않는지: `pending`

VoiceOver 검증은 프로젝트 규칙과 상위 스킬의 범위 밖이므로 이 기록에 완료 증거로 포함하지 않습니다.
