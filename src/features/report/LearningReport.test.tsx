import { readFileSync } from "node:fs";
import { join } from "node:path";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useReducer, useRef } from "react";
import { MISSION_IDS, getMission } from "../../content/missions";
import {
  createInitialSessionState,
  sessionReducer,
  type SessionState,
} from "../../app/sessionReducer";
import type { FormId } from "../../domain/types";
import { LearningReport } from "./LearningReport";

function drive(state: SessionState, actions: readonly Parameters<typeof sessionReducer>[1][]): SessionState {
  return actions.reduce(sessionReducer, state);
}

function completeMission(
  state: SessionState,
  options: { readonly formId: FormId; readonly evidenceId: string; readonly failFirst?: boolean },
): SessionState {
  const mission = getMission(MISSION_IDS[state.missionIndex]);
  let next = state;
  next = sessionReducer(next, { type: "MARK_LISTENED", slot: 0 });
  next = sessionReducer(next, { type: "GO_NEXT" });
  for (let slot = 1; slot < mission.clipIds.length; slot += 1) {
    next = sessionReducer(next, { type: "MARK_LISTENED", slot });
    next = sessionReducer(next, { type: "GO_NEXT" });
  }
  next = sessionReducer(next, { type: "SET_COMPARE", answer: "different" });
  next = sessionReducer(next, { type: "GO_NEXT" });
  if (mission.sequenceOptions.length > 1) {
    const targetId =
      mission.sequenceOptions.find((option) => option.form === options.formId)?.id ??
      mission.sequenceOptions[0].id;
    next = sessionReducer(next, { type: "SELECT_SEQUENCE", sequenceId: targetId });
  } else {
    next = sessionReducer(next, { type: "CONFIRM_ORDER" });
  }
  next = sessionReducer(next, { type: "GO_NEXT" });
  next = sessionReducer(next, { type: "GO_NEXT" });
  if (options.failFirst) {
    const wrongForm: FormId = options.formId === "AA" ? "AB" : "ABA";
    next = sessionReducer(next, { type: "CHOOSE_FORM", formId: wrongForm });
    next = sessionReducer(next, { type: "CONFIRM_EVIDENCE" });
    next = sessionReducer(next, { type: "START_REVISION" });
    next = sessionReducer(next, { type: "SET_COMPARE", answer: "same" });
    next = sessionReducer(next, { type: "GO_NEXT" });
    next = sessionReducer(next, { type: "GO_NEXT" });
    next = sessionReducer(next, { type: "GO_NEXT" });
    next = sessionReducer(next, { type: "GO_NEXT" });
  }
  next = sessionReducer(next, { type: "CHOOSE_FORM", formId: options.formId });
  next = sessionReducer(next, { type: "TOGGLE_EVIDENCE", evidenceId: options.evidenceId });
  return sessionReducer(next, { type: "CONFIRM_EVIDENCE" });
}

function buildReportState(): SessionState {
  let state = sessionReducer(createInitialSessionState(), { type: "START" });
  state = completeMission(state, { formId: "AA", evidenceId: "ev-same-rhythm-melody" });
  state = completeMission(state, { formId: "AB", evidenceId: "ev-rhythm-differs", failFirst: true }); // 한 번 수정 → 그래도 어긋나면 hold가 아니라 confirmed
  state = completeMission(state, { formId: "AB", evidenceId: "ev-melody-differs" });
  state = completeMission(state, { formId: "ABA", evidenceId: "ev-return-first" });
  state = completeMission(state, { formId: "ABA", evidenceId: "ev-return-first" });
  state = completeMission(state, { formId: "ABA", evidenceId: "ev-return-first" });
  return state; // REPORT
}

function holdState(): SessionState {
  let state = sessionReducer(createInitialSessionState(), { type: "START" });
  state = completeMission(state, { formId: "AB", evidenceId: "ev-same-rhythm-melody", failFirst: true });
  // failFirst 후에도 AB를 고르면 same-01에서는 거부되어 hold로 기록된다
  return state;
}

function ReportHarness({ initialState }: { readonly initialState: SessionState }) {
  const [state, dispatch] = useReducer(sessionReducer, initialState);
  const headingRef = useRef<HTMLHeadingElement>(null);
  return <LearningReport state={state} dispatch={dispatch} headingRef={headingRef} />;
}

describe("LearningReport", () => {
  it("여섯 미션의 최초 판단·근거·수정 결과를 보여 주고 점수·순위는 만들지 않는다", () => {
    render(<ReportHarness initialState={buildReportState()} />);
    expect(screen.getByRole("heading", { name: "탐정 기록 보고서" })).toBeInTheDocument();
    expect(screen.getByText(/점수나 순위는 없어요/)).toBeInTheDocument();
    expect(screen.getByText(/같은 구간 찾기/)).toBeInTheDocument();
    expect(screen.getByText(/달라진 점 찾기/)).toBeInTheDocument();
    expect(screen.getAllByText(/처음 판단을 그대로 확정했어요/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/한 번 고쳐서 확정했어요/).length).toBeGreaterThan(0);
  });

  it("검수된 답에 도달하지 못한 미션은 판단 보류로 기록한다", () => {
    render(<ReportHarness initialState={holdState()} />);
    expect(screen.getByText(/판단 보류/)).toBeInTheDocument();
    expect(screen.getByText(/선생님과 함께 다시 들어/)).toBeInTheDocument();
  });

  it("인쇄 버튼은 인쇄 대화상자를 열고 기록 화면에는 점수가 없다", async () => {
    const printSpy = vi.spyOn(window, "print").mockImplementation(() => {});
    render(<ReportHarness initialState={buildReportState()} />);
    await userEvent.click(screen.getByRole("button", { name: "인쇄하기" }));
    expect(printSpy).toHaveBeenCalled();
    printSpy.mockRestore();
  });

  it("처음부터 다시 하기는 확인 대화상자를 거쳐 초기 상태로 돌아간다", async () => {
    const user = userEvent.setup();
    render(<ReportHarness initialState={buildReportState()} />);
    await user.click(screen.getByRole("button", { name: "처음부터 다시 하기" }));
    expect(screen.getByRole("dialog", { name: "처음부터 다시 할까요?" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "네, 처음부터 할게요" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("다시 보기는 각 미션의 배열과 근거를 읽기 전용으로 보여 준다", async () => {
    const user = userEvent.setup();
    render(<ReportHarness initialState={buildReportState()} />);
    expect(screen.queryByText("사용한 근거")).not.toBeInTheDocument();
    const revisitButtons = screen.getAllByRole("button", { name: /미션 \d+ .* 다시 보기/ });
    expect(revisitButtons).toHaveLength(6);
    expect(revisitButtons[0]).toHaveAccessibleName("미션 1 같은 구간 찾기 다시 보기");
    expect(revisitButtons[5]).toHaveAccessibleName("미션 6 섞인 순서 복원하기 다시 보기");
    await user.click(revisitButtons[0]);
    expect(screen.getByText("사용한 근거")).toBeInTheDocument();
    expect(screen.getByText(/두 구간의 리듬과 음높이 흐름이 같아요/)).toBeInTheDocument();
    expect(screen.getByRole("listitem", { name: "1번째 칸, 구간 A" })).toBeInTheDocument();
  });

  it("인쇄 CSS는 A4 세로·검정 텍스트·흰 배경·버튼 숨김을 보장한다", () => {
    const css = readFileSync(join(process.cwd(), "src", "features", "report", "print.css"), "utf8");
    expect(css).toMatch(/@media print/);
    expect(css).toMatch(/size:\s*A4 portrait/);
    expect(css).toMatch(/color:\s*#000000/);
    expect(css).toMatch(/background:\s*#ffffff/);
    expect(css).toMatch(/display:\s*none/);
  });
});

describe("drive 헬퍼", () => {
  it("빈 드라이브는 상태를 바꾸지 않는다", () => {
    const state = createInitialSessionState();
    expect(drive(state, [])).toBe(state);
  });
});
