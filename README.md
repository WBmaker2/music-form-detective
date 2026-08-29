# 악곡 구조 탐정실 (Music Form Detective)

초등 3~6학년 음악 감상 활동. 승인된 짧은 로컬 합성 음악 조각을 듣고 **같음·다름·되돌아옴**을 근거로 AA·AB·ABA 구조를 구분하고 섞인 순서를 복원하는, 점수 없는 정적 웹 앱입니다.

## 실행

```bash
npm install
npm run dev        # 개발 서버 (base /)
npm run build      # typecheck + 프로덕션 빌드 (base /music-form-detective/)
npm run preview    # 빌드 결과 미리보기
```

## 검증

```bash
npm run lint
npm run typecheck
npm run test:run     # 단위·컴포넌트·콘텐츠·경계 테스트
npm run test:a11y    # 자동 접근성 검사 (serious/critical 0건)
npm run check:lines  # TS·TSX·CSS 500줄 미만 검사
npm run build
npm run test:e2e     # Playwright (preview 서버, /music-form-detective/ 하위 경로)
npm run verify       # 위 전부
```

## 경계 (학부모·교사용 안내)

- 학생 응답은 **브라우저 메모리에만** 존재합니다. 서버 전송, 로그인, localStorage·sessionStorage·쿠키 저장이 없습니다.
- 외부 네트워크 요청, 광고, 분석 SDK가 없습니다. 모든 학습 자료는 같은 출처에서 제공됩니다.
- 오디오는 사용자가 버튼을 눌렀을 때만 재생됩니다(자동 재생 없음). 마이크·녹음도 없습니다.
- 새로고침하면 지금까지의 응답이 사라집니다(앱 안내 문구에 표시).
- 다크 모드 없음: 밝은 교실용 라이트 모드로 고정합니다.

## 구조

- `src/domain` — 순수 판정 함수(formEvaluator)와 타입. 정오·판단 보류는 이 계층만 계산합니다.
- `src/content` — 검수된 고정 미션 6개와 콘텐츠 검수기.
- `src/app` — useReducer 세션 상태와 단계 전이 잠금.
- `src/features` — 입구, 학습 작업대, 결과 기록 화면.
- `src/assets/audio` — 승인된 합성 WAV 6개와 `audio-manifest.json`(SHA-256 포함).
- `docs/` — 콘텐츠 검수, 오디오·이미지 권리 장부, QA 체크리스트.

## 음원 재생성

WAV는 노트 이벤트 표(구현 계획 §4.1)로부터 결정론적으로 생성됩니다:

```bash
node scripts/render-approved-clips.mjs
```

생성 후 `docs/audio-rights-ledger.md`와 manifest의 SHA-256이 자동으로 갱신·대조됩니다. 음악 교사 청취 검수 전에는 출시 준비 완료로 표시하지 않습니다.
