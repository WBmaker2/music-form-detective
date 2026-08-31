# 학습자 문구 감사 장부

감사일: 2026-08-31
후보 수집: `work/elementary-webapp-ux-language-candidates.md`
대상 학년: 초등 3–6학년, 주 검토 초3–4
상태: 적용 및 사후 검증 완료

후보 수집기는 테스트·개발 문구도 포함하므로 자동 인증으로 사용하지 않았습니다. 아래 장부는 실제 학생 화면에서 보이거나 조작 이름으로 사용되는 항목만 수동 분류했습니다.

| issue-id | screen/state | surface | source/evidence | target grade | before | difficulty signals | after | learning intent preserved | curriculum terms and facts preserved | comprehension probe | visual readability link | verification state | status |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| EDU-LANG-001 | 미션 5·6 / 배열 선택 후 | button | `src/features/music-form/StepPanels.tsx:244`, 로컬 Browser 선택형 단계 | 3–6 | `근거 고르기` | ambiguous-reference, inconsistent-label | `전체 듣기` | yes | yes | 결과 예측: 변경 후 전체 듣기 단계로 이동하고 다음 `근거 고르기`를 예측함 | EDU-UX-003 | confirmed | fixed |
| EDU-LANG-002 | 보고서 / 카드 복습 | aria/button | `src/features/report/LearningReport.tsx:85-92`, 로컬 Browser 보고서 DOM | 3–6 | visible `다시 보기`, 접근 이름도 동일 | inconsistent-label, ambiguous-reference | visible `다시 보기`, 접근 이름 `미션 N 제목 다시 보기` | yes | yes | 결과 예측: 여섯 미션 중 열 대상을 이름으로 구분함 | EDU-UX-002 | confirmed | fixed |
| EDU-LANG-003 | 근거 / 오답 | feedback | `src/features/music-form/FeedbackPanel.tsx:14-24`, 로컬 `320×800` 오답 화면 | 3–6 | `한 번 더 살펴볼까요?`와 힌트 | none requiring rewrite | 문구 변경 없음. focus/scroll만 개선 | yes | yes | 회복 행동: 제목을 읽고 Tab으로 `한 번 다시 고칠래요`에 도달함 | EDU-UX-001 | confirmed by unit/E2E and Browser focus state | fixed |

## 상태별 검토

- `entry`: 제목은 음악 구조 활동임을 보여 주고 목표 카드가 “소리를 듣고 근거로 구조를 말해 보기”를 설명합니다. 첫 CTA는 하나입니다.
- `instruction`: 미션 prompt는 듣기·비교·배열 등 현재 행동을 직접 말합니다. `형식`, `근거`, `배열`은 선택지·카드와 함께 제시되므로 핵심 용어를 임의로 삭제하지 않습니다.
- `input-or-choice`: 형식 선택지는 `A-A`, `A-B`, `A-B-A`처럼 기호와 쉬운 풀이를 함께 제공합니다. 근거는 현재 미션의 검수된 목록만 노출됩니다.
- `hint`: 오답 뒤 정답을 바로 공개하지 않고 다시 들을 대상과 관찰 기준을 알려 줍니다.
- `correct/incorrect`: 확인 결과는 확정·보류와 피드백 문구로 구분됩니다. 오답 뒤 회복 행동은 포커스 개선 대상입니다.
- `empty`: 형식·근거를 선택하지 않으면 `형식 확인`이 reducer 계약상 머물며, 선택 UI와 비활성 상태가 안내합니다.
- `loading/error`: 오디오 잠금·렌더 오류는 기술 스택이나 내부 ID 대신 선생님에게 말할 행동으로 안내합니다.
- `completion/next-learning-action`: 보고서는 확정·보류 기록, 인쇄, 처음부터 다시 보기라는 다음 행동을 보여 줍니다.

## 변환 승인

- EDU-LANG-001은 교과 의미를 바꾸는 단순화가 아니라 실제 단계 전이에 맞춘 행동 동사 교정이므로 적용 승인합니다.
- EDU-LANG-002는 화면에 보이는 문장을 바꾸지 않고 접근 이름에 미션 맥락을 추가하므로 학습 의도와 사실을 보존합니다.
- EDU-LANG-003은 문구를 바꾸지 않습니다. 상태 제목으로 포커스를 이동해 동일 문구를 실제 회복 상태에서 읽고 실행하게 합니다.
