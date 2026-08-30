# 출시 증거 기록 (release evidence)

배포는 사용자의 별도 출시 승인(2026-08-29 채팅 **"모두 승인"**) 후 진행되었다. 이 승인에는 여섯 합성 음원의 생성·교육적 사용과 교과·문구 검수의 일괄 승인이 포함된다(docs/content-review.md, docs/audio-rights-ledger.md).

## 최신 리디자인 배포 (2026-08-30)

| 항목 | 값 |
|---|---|
| 저장소 | [WBmaker2/music-form-detective](https://github.com/WBmaker2/music-form-detective) |
| 브랜치 | `main` |
| 배포 커밋 | [`07416c4`](https://github.com/WBmaker2/music-form-detective/commit/07416c4c84443b4621cb549fcbe108d3b11032b5) `test: align keyboard e2e with icon status` |
| CI 워크플로 | [run 33294885004](https://github.com/WBmaker2/music-form-detective/actions/runs/33294885004) — **success** |
| Deploy 워크플로 | [run 33294884999](https://github.com/WBmaker2/music-form-detective/actions/runs/33294884999) — **success** |
| 공개 앱 | [https://wbmaker2.github.io/music-form-detective/](https://wbmaker2.github.io/music-form-detective/) |

공개 URL에서 `lang=ko`, 제목 `악곡 구조 탐정실`, `/music-form-detective/` 하위 경로 자산을 확인했습니다. in-app Browser 375×812에서 6개 미션을 완주했고, 보고서 카드 6개·가로 넘침 0px·콘솔 오류 0건을 확인했습니다.

## 이전 배포 정보 (2026-08-29)

| 항목 | 값 |
|---|---|
| 저장소 | https://github.com/WBmaker2/music-form-detective (public) |
| 브랜치 | main |
| 배포 방식 | GitHub Actions `deploy-pages.yml` (Pages build_type=workflow) |
| 배포 URL | https://wbmaker2.github.io/music-form-detective/ |
| 배포일 | 2026-08-29 |
| 배포 커밋 | `1a050cf` fix: bind preview server to 127.0.0.1 for CI e2e |
| Deploy 워크플로 | run 33227830117 — **success** |
| CI 워크플로 | run 33227830119 — **success** (lint·typecheck·build·148 테스트·E2E 7건) |

## 로컬 검증 (배포 전)

`npm run verify` 종료 코드 0:

- lint 오류 0건(경고 0건), typecheck 오류 0건
- 단위·컴포넌트·콘텐츠·a11y·경계 테스트 148개 통과(13개 파일, release 4건은 dist 빌드 후 활성화)
- axe serious/critical 0건(주요 화면 7종)
- TS·TSX·CSS 500줄 이상 0개
- 프로덕션 빌드 base `/music-form-detective/` 확인
- E2E 7개 시나리오 통과(6미션 완주·키보드 완주·320px 넘침 0·축소 모션 대체·오디오 실패 잠금·자동재생 없음)
- `git diff --check` 출력 없음

## 공개 앱 확인 (배포 후, scripts/verify-live.mjs)

375×812 뷰포트에서 라이브 URL로 여섯 미션 실제 완주:

- 제목 "악곡 구조 탐정실", favicon `/music-form-detective/favicon.svg` 참조 정상
- HTML·자산이 모두 `/music-form-detective/` 하위 경로에서 로드
- 콘솔 오류 0건, 페이지 오류 0건, 실패 요청 0건
- 전 단계에서 가로 넘침 0px
- 기록 보고서에 미션별 행 6개 도달
- 미션 전환 시 의도적으로 중단된 오디오 다운로드 3건(ERR_ABORTED, pause에 의한 정상 동작)

## 남은 단계

- [x] **교과·음원 검수**: 2026-08-29 프로젝트 소유자(WBmaker2) "모두 승인". 여섯 미션 `reviewStatus`는 `approved`(docs/content-review.md).
- [x] **HVC 관리자 등록과 정적 갤러리 동기화**: 2026-08-29 완료. 관리자 작업실에서 앱 등록(제목·소개·URL·GitHub·태그·썸네일·학년 밴드 3-4/5-6) 후 Sync Static Gallery 워크플로(run 33228630872, **success**)로 스냅샷 커밋(`chore: sync static gallery`, vibecoding-lab `3817074`)·푸시·Vercel 배포까지 확인.
- [x] vibehong.shop 갤러리 반영 확인: https://www.vibehong.shop/ 에 "악곡 구조 탐정실" 노출.
- 권고: 자동화에 사용된 관리자 비밀번호가 채팅에 노출되었으므로 Vercel 환경 변수 `ADMIN_PASSWORD_HASH`를 새 값으로 갱신할 것.

## 재배포 방법

main에 푸시하면 `deploy-pages.yml`이 자동으로 빌드·배포한다. 수동 배포는 Actions의 "Deploy to GitHub Pages"에서 workflow_dispatch로 실행한다.
