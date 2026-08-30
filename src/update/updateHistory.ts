export interface UpdateHistoryEntry {
  readonly date: string;
  readonly note: string;
}

export const UPDATE_HISTORY: readonly UpdateHistoryEntry[] = [
  { date: "2026-08-30", note: "학습 작업대·모바일 화면 전체 리디자인" },
  { date: "2026-08-29", note: "첫 구현 — 여섯 미션과 듣기·비교·배열 화면" },
  { date: "2026-08-28", note: "구현 계획 확정" },
];
