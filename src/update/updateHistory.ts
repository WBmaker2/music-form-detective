export interface UpdateHistoryEntry {
  readonly date: string;
  readonly note: string;
}

export const UPDATE_HISTORY: readonly UpdateHistoryEntry[] = [
  { date: "2026-08-31", note: "학습자 점검 — 오답 회복 포커스·선택형 다음 행동·보고서 복습 이름 개선" },
  { date: "2026-08-30", note: "학습 작업대·모바일 화면 전체 리디자인" },
  { date: "2026-08-29", note: "첫 구현 — 여섯 미션과 듣기·비교·배열 화면" },
  { date: "2026-08-28", note: "구현 계획 확정" },
];
