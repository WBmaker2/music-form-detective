# 악곡 구조 탐정실 디자인 시스템

> 원본 검색 결과: [design-system/music-form-detective/MASTER.md](./music-form-detective/MASTER.md)

이 문서는 `$ui-ux-pro-max`가 만든 제품 전역 방향을 현재 교육용 앱의 오프라인·라이트 모드·한국어 학습자 계약에 맞게 적용한 요약입니다. 제품 사실은 [`PRODUCT.md`](../PRODUCT.md), 기능 범위와 수용 기준은 [`work/education-webapp-redesign-plan.md`](../work/education-webapp-redesign-plan.md)를 기준으로 합니다.

## 방향

- 핵심 은유: 점수 없는 음악 탐정의 관찰 기록
- 시각 문법: 절제된 Swiss 스타일의 관찰 보드, 얇은 구분선, 단단한 잉크 위계
- 첫 화면의 질문: “무엇을 듣고, 무엇을 비교해야 하지?”
- 화면의 순서: 질문 → 소리/구간 조작 → 현재 상태 → 다음 조건 → 한 가지 주요 행동
- 장식 SVG는 입구의 맥락 보조물로만 두고, 학습 화면에서는 구간·근거·단계가 주인공이 됩니다.

## 색상 토큰

```css
--color-canvas: #f8fafc;
--color-surface: #ffffff;
--color-surface-soft: #f1f3f5;
--color-ink: #0f172a;
--color-ink-muted: #475569;
--color-action: #1e3a5f;
--color-action-strong: #172f4d;
--color-focus: #2563eb;
--color-confirm: #059669;
--color-warning: #b45309;
--color-danger: #b91c1c;
--color-line: #d8e0ea;
```

텍스트 대비는 일반 본문 4.5:1 이상을 목표로 하며, 색만으로 정답·완료·오답을 전달하지 않습니다. 확인·수정·보류 문장을 함께 제공합니다. 어두운 테마는 추가하지 않습니다.

## 서체와 크기

외부 Google Fonts를 호출하지 않습니다. 기존 정적·로컬 경계를 지키며 한글 시스템 스택을 사용합니다.

```css
--font-display: ui-rounded, "SF Pro Rounded", "Apple SD Gothic Neo", "Noto Sans KR", sans-serif;
--font-body: ui-sans-serif, "Apple SD Gothic Neo", "Noto Sans KR", sans-serif;
--text-body: 1rem;
--text-small: 0.875rem;
--text-title: clamp(1.6rem, 4vw, 2.8rem);
--text-section: clamp(1.25rem, 2vw, 1.75rem);
```

본문은 최소 1rem, 행간 1.6, 긴 설명은 65~75ch 안으로 제한합니다. 제목은 자연스럽게 줄바꿈하며 복사·붙여넣기 가능한 텍스트로 유지합니다.

## 공간·표면

- 간격 단위: 4px, 8px, 16px, 24px, 32px, 48px
- 콘텐츠 최대 폭: 72rem, 모바일 좌우 여백: 16px, 데스크톱 좌우 여백: 32px
- 외곽 작업 보드: 16px 반경, 얕은 그림자 또는 선 중 하나만 사용
- 내부 선택·구간 조작: 12px 반경, 1px 선, 선택 시 배경·선·상태 문장 동시 변화
- 하드 오프셋 그림자, 장식용 그라디언트, 유리 효과, 이모지 아이콘은 사용하지 않습니다.

## 버튼·상태

- 화면별 primary CTA는 하나입니다. 보조 행동은 outline 또는 text 스타일입니다.
- 모든 버튼의 시각 높이와 터치 영역은 최소 44px입니다.
- `구간 비교하기`, `형식 확인`에는 기존 `gi-pulse` 강조를 적용합니다. 입구 시작 버튼과 일반 듣기 버튼은 정적 강조로 두어 깜빡임이 과해지지 않게 합니다.
- 재생 상태는 `아직 안 들었어요`, `듣는 중`, `들었어요`처럼 문장으로 표시하고 버튼 옆에 붙이지 않습니다.
- `:focus-visible`은 3px 청색 링과 2px 여백으로 표시하며, 포커스 대상이 헤더에 가리지 않도록 `scroll-padding-top`을 둡니다.

## 반응형 규칙

- 기본은 모바일 세로 흐름입니다. 375px에서 질문·핵심 조작·다음 조건이 첫 화면에 가까이 모입니다.
- 768px 이상에서 듣기/관찰 보드를 2열로 확장하되 버튼 순서는 DOM 순서를 유지합니다.
- 1024px 이상에서 콘텐츠 폭과 여백을 늘리고, 작업 단계는 상단 진행 지도와 본문 보드로 분리합니다.
- 320px에서도 가로 스크롤이 없어야 하며, 긴 식별자·문구는 `overflow-wrap: anywhere`로 줄바꿈합니다.
- 고정 하단 바는 사용하지 않습니다. 핵심 CTA가 콘텐츠 아래에서 자연스럽게 이어져 포커스를 가리지 않게 합니다.

## 모션

- 단계 전환은 `opacity`와 작은 `translateY`만 사용하고 300ms 안팎으로 제한합니다.
- 상태 변화는 레이아웃을 밀지 않는 배경·선·opacity 전환으로 처리합니다.
- `prefers-reduced-motion: reduce` 또는 앱 동작 줄이기 선택 시 모든 반복 애니메이션을 멈추고, `gi-pulse`는 3px 고정 외곽선과 텍스트 상태로 대체합니다.

## 아이콘·자산

새 아이콘 라이브러리나 이모지를 추가하지 않습니다. 기존 SVG는 장식으로 `aria-hidden="true"`를 유지하고, 의미 있는 조작은 텍스트 버튼으로 제공합니다. 오디오·파비콘·기존 SVG는 권리 장부와 원본 파일명을 유지합니다.
