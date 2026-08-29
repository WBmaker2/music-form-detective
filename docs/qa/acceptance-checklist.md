# 수용 점검 목록 (acceptance checklist)

> 자동 검증은 `npm run verify`로 재현한다. 사람 검수 항목은 출시 승인 전 별도로 수행한다.

## 자동으로 증명되는 항목 (verify 통과 = ✅)

| 항목 | 검증 위치 | 상태 |
|---|---|---|
| 6개 고정 미션·ID 유일성·참조 무결성·복수 해법 | src/content/*test* | ✅ |
| manifest SHA-256 = 실제 WAV, approved | src/content/missions.test.ts, tests/assets | ✅ |
| 순수 판정(AA·AB·ABA·ABB·근거·manifest 거부) | src/domain/formEvaluator.test.ts | ✅ |
| 전이 잠금·응답 보존·재시작·판단 보류 | src/app/sessionReducer.test.ts | ✅ |
| 사용자 클릭 전 재생 없음·단계 게이트·수정 기회 1회 | src/features/music-form/*test* | ✅ |
| 결과 기록에 점수·순위 없음, 판단 보류 표기 | src/features/report/LearningReport.test.tsx | ✅ |
| axe serious/critical 0건 (주요 화면 7종) | tests/a11y | ✅ |
| 네트워크 요청 0건, 저장소·쿠키 0건, 자동재생 없음 | tests/privacy | ✅ |
| dist base=/music-form-detective/, 외부 URL 없음 | tests/release (build 후) | ✅ |
| TS·TSX·CSS 500줄 미만 | scripts/check-file-lines.mjs | ✅ |
| E2E: 6미션 완주·키보드 완주·320px 넘침 0·축소 모션 대체·오디오 실패 잠금 | e2e/* | ✅ (로컬 실행 기준) |

## 사람 검수가 필요한 항목 (출시 전)

- [x] 음악 교사 청취 검수 — 2026-08-29 프로젝트 소유자(WBmaker2) 일괄 승인 (docs/audio-rights-ledger.md)
- [x] 교과 검수자의 미션·근거 체계 승인 — 2026-08-29 "모두 승인" (docs/content-review.md)
- [x] 어린이용 문장 난이도 점검 — 프로젝트 소유자 승인
- [ ] 실제 태블릿(320·375px) 가독성 확인 — 라이브 검증으로 375px 소프트웨어 확인(완료), 실기기 확인은 선택
- [x] 이미지 자산 맥락·편향 검수 — 자체 제작 SVG, 글자·정답 요소 없음(자동 테스트)

## 출시 게이트 (계획 §15·Task 9)

- [x] npm run verify 전체 통과 (2026-08-29)
- [x] 사용자의 별도 출시 승인 — 2026-08-29 "모두 승인"
- [x] git remote 생성·push (WBmaker2/music-form-detective, main)
- [x] GitHub Actions 성공 후 https://wbmaker2.github.io/music-form-detective/ 확인 (run 33227830117·33227830119, scripts/verify-live.mjs 통과)
- [x] HVC 등록·갤러리 동기화 — 완료(2026-08-29). 관리자 등록 + Sync Static Gallery(run 33228630872) + vibehong.shop 반영 확인. 자동화에 쓴 관리자 비밀번호는 채팅에 노출되었으므로 Vercel `ADMIN_PASSWORD_HASH` 갱신 권고.
