import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { axe } from "vitest-axe";
import { App } from "../../src/app/App";
import { LearningReport } from "../../src/features/report/LearningReport";
import { MISSION_IDS, getMission } from "../../src/content/missions";
import { createInitialSessionState, sessionReducer, type SessionState } from "../../src/app/sessionReducer";
import { createRef } from "react";

function seriousOrCritical(container: HTMLElement) {
  return axe(container).then((results) =>
    results.violations.filter((violation) => violation.impact === "serious" || violation.impact === "critical"),
  );
}

async function walkToEvidence(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getByRole("button", { name: "탐정 활동 시작하기" }));
  await user.click(screen.getByRole("button", { name: "첫 번째 소리 듣기" }));
  await user.click(screen.getByRole("button", { name: "다음 소리 듣기" }));
  await user.click(screen.getByRole("button", { name: "두 번째 소리 듣기" }));
  await user.click(screen.getByRole("button", { name: "구간 비교하기" }));
}

function buildReportState(): SessionState {
  const forms = ["AA", "AB", "AB", "ABA", "ABA", "ABA"] as const;
  const evidences = [
    "ev-same-rhythm-melody",
    "ev-rhythm-differs",
    "ev-melody-differs",
    "ev-return-first",
    "ev-return-first",
    "ev-return-first",
  ] as const;
  let state = sessionReducer(createInitialSessionState(), { type: "START" });
  for (let missionIndex = 0; missionIndex < 6; missionIndex += 1) {
    const mission = getMission(MISSION_IDS[missionIndex]);
    state = sessionReducer(state, { type: "MARK_LISTENED", slot: 0 });
    state = sessionReducer(state, { type: "GO_NEXT" });
    for (let slot = 1; slot < mission.clipIds.length; slot += 1) {
      state = sessionReducer(state, { type: "MARK_LISTENED", slot });
      state = sessionReducer(state, { type: "GO_NEXT" });
    }
    state = sessionReducer(state, { type: "SET_COMPARE", answer: "different" });
    state = sessionReducer(state, { type: "GO_NEXT" });
    if (mission.sequenceOptions.length > 1) {
      state = sessionReducer(state, { type: "SELECT_SEQUENCE", sequenceId: mission.sequenceOptions[0].id });
    } else {
      state = sessionReducer(state, { type: "CONFIRM_ORDER" });
    }
    state = sessionReducer(state, { type: "GO_NEXT" });
    state = sessionReducer(state, { type: "GO_NEXT" });
    state = sessionReducer(state, { type: "CHOOSE_FORM", formId: forms[missionIndex] });
    state = sessionReducer(state, { type: "TOGGLE_EVIDENCE", evidenceId: evidences[missionIndex] });
    state = sessionReducer(state, { type: "CONFIRM_EVIDENCE" });
  }
  return state;
}

describe("자동 접근성 검사 (serious·critical 0건)", () => {
  it("입구 화면", async () => {
    const { container } = render(<App />);
    const violations = await seriousOrCritical(container);
    expect(violations).toEqual([]);
  });

  it("듣기 단계", async () => {
    const user = userEvent.setup();
    const { container } = render(<App />);
    await user.click(screen.getByRole("button", { name: "탐정 활동 시작하기" }));
    const violations = await seriousOrCritical(container);
    expect(violations).toEqual([]);
  });

  it("비교 단계", async () => {
    const user = userEvent.setup();
    const { container } = render(<App />);
    await walkToEvidence(user);
    const violations = await seriousOrCritical(container);
    expect(violations).toEqual([]);
  });

  it("배열 단계", async () => {
    const user = userEvent.setup();
    const { container } = render(<App />);
    await walkToEvidence(user);
    await user.click(screen.getByRole("button", { name: "같은 구간이에요" }));
    await user.click(screen.getByRole("button", { name: "배열하러 가기" }));
    const violations = await seriousOrCritical(container);
    expect(violations).toEqual([]);
  });

  it("전체 듣기 단계", async () => {
    const user = userEvent.setup();
    const { container } = render(<App />);
    await walkToEvidence(user);
    await user.click(screen.getByRole("button", { name: "같은 구간이에요" }));
    await user.click(screen.getByRole("button", { name: "배열하러 가기" }));
    await user.click(screen.getByRole("button", { name: "이 순서로 정했어요" }));
    await user.click(screen.getByRole("button", { name: "전체로 듣기" }));
    const violations = await seriousOrCritical(container);
    expect(violations).toEqual([]);
  });

  it("근거 단계", async () => {
    const user = userEvent.setup();
    const { container } = render(<App />);
    await walkToEvidence(user);
    await user.click(screen.getByRole("button", { name: "같은 구간이에요" }));
    await user.click(screen.getByRole("button", { name: "배열하러 가기" }));
    await user.click(screen.getByRole("button", { name: "이 순서로 정했어요" }));
    await user.click(screen.getByRole("button", { name: "전체로 듣기" }));
    await user.click(screen.getByRole("button", { name: "근거 고르기" }));
    const violations = await seriousOrCritical(container);
    expect(violations).toEqual([]);
  });

  it("결과 기록 화면", async () => {
    const headingRef = createRef<HTMLHeadingElement>();
    const { container } = render(
      <LearningReport
        state={buildReportState()}
        dispatch={() => {}}
        headingRef={headingRef}
      />,
    );
    const violations = await seriousOrCritical(container);
    expect(violations).toEqual([]);
  });
});
