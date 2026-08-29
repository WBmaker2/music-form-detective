import { getMission, MISSION_IDS } from "../content/missions";
import {
  createInitialSessionState,
  sessionReducer,
  type SessionAction,
  type SessionState,
} from "./sessionReducer";

function drive(state: SessionState, actions: readonly SessionAction[]): SessionState {
  return actions.reduce(sessionReducer, state);
}

function startSession(): SessionState {
  return sessionReducer(createInitialSessionState(), { type: "START" });
}

/** 현재 미션의 EVIDENCE 직전(PLAY_ALL)까지 최소 응답으로 전진한다. */
function driveToEvidence(state: SessionState): SessionState {
  const mission = getMission(MISSION_IDS[state.missionIndex]);
  const actions: SessionAction[] = [];
  const slots = mission.clipIds.length;
  actions.push({ type: "MARK_LISTENED", slot: 0 }, { type: "GO_NEXT" });
  for (let slot = 1; slot < slots; slot += 1) {
    actions.push({ type: "MARK_LISTENED", slot }, { type: "GO_NEXT" });
  }
  actions.push({ type: "SET_COMPARE", answer: "different" }, { type: "GO_NEXT" });
  if (mission.sequenceOptions.length > 1) {
    actions.push({ type: "SELECT_SEQUENCE", sequenceId: mission.sequenceOptions[0].id });
  } else {
    actions.push({ type: "CONFIRM_ORDER" });
  }
  actions.push({ type: "GO_NEXT" }, { type: "GO_NEXT" }); // ORDER → PLAY_ALL → EVIDENCE
  return drive(state, actions);
}

function completeCurrentMission(state: SessionState): SessionState {
  const mission = getMission(MISSION_IDS[state.missionIndex]);
  const atEvidence = driveToEvidence(state);
  return drive(atEvidence, [
    { type: "CHOOSE_FORM", formId: mission.acceptedFormIds[0] },
    { type: "TOGGLE_EVIDENCE", evidenceId: mission.validEvidenceIds[0] },
    { type: "CONFIRM_EVIDENCE" },
  ]);
}

function completeAll(state: SessionState): SessionState {
  let current = state;
  for (let index = 0; index < 6; index += 1) {
    current = completeCurrentMission(current);
  }
  return current;
}

describe("초기 상태와 시작", () => {
  it("초기 상태는 INTRO이고 여섯 미션 응답 칸을 비워 둔다", () => {
    const state = createInitialSessionState();
    expect(state.step).toBe("INTRO");
    expect(state.missionIndex).toBe(0);
    expect(Object.keys(state.responses)).toHaveLength(6);
    for (const missionId of MISSION_IDS) {
      expect(state.responses[missionId].outcome).toBeNull();
      expect(state.responses[missionId].attempts).toEqual([]);
    }
  });

  it("START는 첫 미션의 LISTEN_A로 이동한다", () => {
    const state = startSession();
    expect(state.step).toBe("LISTEN_A");
    expect(state.missionIndex).toBe(0);
  });
});

describe("건너뛰기 잠금", () => {
  it("INTRO에서 GO_NEXT는 상태를 바꾸지 않는다", () => {
    const state = createInitialSessionState();
    expect(sessionReducer(state, { type: "GO_NEXT" })).toBe(state);
  });

  it("구간 A를 듣기 전에는 LISTEN_A에서 나가지 못한다", () => {
    const state = startSession();
    expect(sessionReducer(state, { type: "GO_NEXT" })).toBe(state);
  });

  it("구간 B를 듣기 전에는 LISTEN_B에서 나가지 못한다", () => {
    const state = drive(startSession(), [{ type: "MARK_LISTENED", slot: 0 }, { type: "GO_NEXT" }]);
    expect(sessionReducer(state, { type: "GO_NEXT" })).toBe(state);
  });

  it("같음·다름을 고르기 전에는 COMPARE에서 나가지 못한다", () => {
    const state = drive(startSession(), [
      { type: "MARK_LISTENED", slot: 0 },
      { type: "GO_NEXT" },
      { type: "MARK_LISTENED", slot: 1 },
      { type: "GO_NEXT" },
    ]);
    expect(state.step).toBe("COMPARE");
    expect(sessionReducer(state, { type: "GO_NEXT" })).toBe(state);
  });

  it("배열을 확정하기 전에는 ORDER에서 나가지 못한다", () => {
    const state = drive(startSession(), [
      { type: "MARK_LISTENED", slot: 0 },
      { type: "GO_NEXT" },
      { type: "MARK_LISTENED", slot: 1 },
      { type: "GO_NEXT" },
      { type: "SET_COMPARE", answer: "same" },
      { type: "GO_NEXT" },
    ]);
    expect(state.step).toBe("ORDER");
    expect(sessionReducer(state, { type: "GO_NEXT" })).toBe(state);
  });

  it("범위를 벗어난 슬롯 듣기 기록은 무시한다", () => {
    const state = startSession();
    const next = sessionReducer(state, { type: "MARK_LISTENED", slot: 9 });
    expect(next).toBe(state);
  });
});

describe("정상 전이와 응답 기록", () => {
  it("듣기→비교→배열→전체 재생→근거 순서로 진행한다", () => {
    const state = driveToEvidence(startSession());
    expect(state.step).toBe("EVIDENCE");
    const response = state.responses["form-same-01"];
    expect(response.listenedSlots).toEqual([0, 1]);
    expect(response.compareAnswer).toBe("different");
    expect(response.orderConfirmed).toBe(true);
  });

  it("타일 이동은 두 칸을 교환하고 확정 뒤에는 막힌다", () => {
    let state = startSession();
    for (let index = 0; index < 2; index += 1) {
      state = completeCurrentMission(state);
    }
    expect(state.missionIndex).toBe(2); // form-ab-03: 타일 [A1, B1]
    state = drive(state, [
      { type: "MARK_LISTENED", slot: 0 },
      { type: "GO_NEXT" },
      { type: "MARK_LISTENED", slot: 1 },
      { type: "GO_NEXT" },
      { type: "SET_COMPARE", answer: "different" },
      { type: "GO_NEXT" },
    ]);
    expect(state.step).toBe("ORDER");
    expect(state.responses["form-ab-03"].tileOrder).toEqual(["A1", "B1"]);
    const moved = sessionReducer(state, { type: "MOVE_TILE", from: 0, to: 1 });
    expect(moved.responses["form-ab-03"].tileOrder).toEqual(["B1", "A1"]);
    const confirmed = sessionReducer(moved, { type: "CONFIRM_ORDER" });
    const afterConfirm = sessionReducer(confirmed, { type: "MOVE_TILE", from: 0, to: 1 });
    expect(afterConfirm.responses["form-ab-03"].tileOrder).toEqual(["B1", "A1"]);
    expect(afterConfirm.responses["form-ab-03"].orderConfirmed).toBe(true);
  });

  it("선택형 미션에서는 옵션 선택이 배열 확정을 대신한다", () => {
    let state = startSession();
    for (let index = 0; index < 4; index += 1) {
      state = completeCurrentMission(state);
    }
    expect(state.missionIndex).toBe(4);
    state = drive(state, [
      { type: "MARK_LISTENED", slot: 0 },
      { type: "GO_NEXT" },
      { type: "MARK_LISTENED", slot: 1 },
      { type: "GO_NEXT" },
      { type: "SET_COMPARE", answer: "different" },
      { type: "GO_NEXT" },
    ]);
    expect(state.step).toBe("ORDER");
    expect(sessionReducer(state, { type: "MOVE_TILE", from: 0, to: 1 })).toBe(state);
    const selected = sessionReducer(state, { type: "SELECT_SEQUENCE", sequenceId: "choice-abb" });
    expect(selected.responses["form-choice-05"].selectedSequenceId).toBe("choice-abb");
    expect(sessionReducer(state, { type: "SELECT_SEQUENCE", sequenceId: "no-such-option" })).toBe(state);
  });

  it("PLAY_ALL은 별도 응답 없이 다음 단계로 간다", () => {
    const state = driveToEvidence(startSession());
    const backToPlayAll = drive(state, [{ type: "GO_BACK" }]);
    expect(backToPlayAll.step).toBe("PLAY_ALL");
    expect(sessionReducer(backToPlayAll, { type: "GO_NEXT" }).step).toBe("EVIDENCE");
  });
});

describe("근거 확정과 수정 기회", () => {
  it("옳은 형식과 근거로 확정하면 다음 미션으로 진행한다", () => {
    const state = completeCurrentMission(startSession());
    expect(state.missionIndex).toBe(1);
    expect(state.step).toBe("LISTEN_A");
    expect(state.responses["form-same-01"].outcome).toEqual({
      status: "confirmed",
      formId: "AA",
      evidenceIds: ["ev-same-rhythm-melody"],
    });
    expect(state.responses["form-same-01"].attempts).toHaveLength(1);
    expect(state.responses["form-same-01"].attempts[0].accepted).toBe(true);
  });

  it("거부되면 수정 기회가 남아 있는 동안에는 같은 단계에 머문다", () => {
    const atEvidence = driveToEvidence(startSession());
    const rejected = drive(atEvidence, [
      { type: "CHOOSE_FORM", formId: "AB" },
      { type: "TOGGLE_EVIDENCE", evidenceId: "ev-same-rhythm-melody" },
      { type: "CONFIRM_EVIDENCE" },
    ]);
    expect(rejected.step).toBe("EVIDENCE");
    expect(rejected.missionIndex).toBe(0);
    expect(rejected.responses["form-same-01"].outcome).toBeNull();
    expect(rejected.responses["form-same-01"].attempts[0].accepted).toBe(false);
  });

  it("START_REVISION은 COMPARE로 되돌리고 수정 횟수를 1로 기록한다", () => {
    const atEvidence = driveToEvidence(startSession());
    const rejected = drive(atEvidence, [
      { type: "CHOOSE_FORM", formId: "AB" },
      { type: "CONFIRM_EVIDENCE" },
    ]);
    const revising = sessionReducer(rejected, { type: "START_REVISION" });
    expect(revising.step).toBe("COMPARE");
    expect(revising.responses["form-same-01"].revisionCount).toBe(1);
  });

  it("수정 기회를 다 쓰고 거부되면 판단 보류로 기록하고 진행한다", () => {
    const atEvidence = driveToEvidence(startSession());
    const rejected = drive(atEvidence, [
      { type: "CHOOSE_FORM", formId: "AB" },
      { type: "CONFIRM_EVIDENCE" },
      { type: "START_REVISION" },
      { type: "SET_COMPARE", answer: "same" },
      { type: "GO_NEXT" },
      { type: "GO_NEXT" },
      { type: "GO_NEXT" },
      { type: "GO_NEXT" },
      { type: "CHOOSE_FORM", formId: "AB" },
      { type: "TOGGLE_EVIDENCE", evidenceId: "ev-same-rhythm-melody" },
      { type: "CONFIRM_EVIDENCE" },
    ]);
    expect(rejected.responses["form-same-01"].outcome).toEqual({
      status: "hold",
      formId: "AB",
      evidenceIds: ["ev-same-rhythm-melody"],
    });
    expect(rejected.missionIndex).toBe(1);
    expect(rejected.step).toBe("LISTEN_A");
  });

  it("형식을 고르지 않고 확정하면 거부로 기록하고 머문다", () => {
    const atEvidence = driveToEvidence(startSession());
    const rejected = sessionReducer(atEvidence, { type: "CONFIRM_EVIDENCE" });
    expect(rejected.step).toBe("EVIDENCE");
    expect(rejected.responses["form-same-01"].outcome).toBeNull();
  });

  it("여섯 미션을 모두 끝내면 REPORT에 도달한다", () => {
    const state = completeAll(startSession());
    expect(state.step).toBe("REPORT");
    for (const missionId of MISSION_IDS) {
      expect(state.responses[missionId].outcome?.status).toBe("confirmed");
    }
  });
});

describe("뒤로 가기와 응답 보존", () => {
  it("GO_BACK은 직전 단계로 가면서 응답을 보존한다", () => {
    const atEvidence = driveToEvidence(startSession());
    const withChoice = drive(atEvidence, [
      { type: "CHOOSE_FORM", formId: "AA" },
      { type: "TOGGLE_EVIDENCE", evidenceId: "ev-same-rhythm-melody" },
    ]);
    const back = sessionReducer(withChoice, { type: "GO_BACK" });
    expect(back.step).toBe("PLAY_ALL");
    expect(back.responses["form-same-01"].chosenFormId).toBe("AA");
    expect(back.responses["form-same-01"].evidenceIds).toEqual(["ev-same-rhythm-melody"]);
  });

  it("LISTEN_A에서는 더 이상 뒤로 가지 않는다", () => {
    const state = startSession();
    expect(sessionReducer(state, { type: "GO_BACK" })).toBe(state);
  });

  it("끝낸 미션의 첫 단계에서 뒤로 가면 완료된 미션을 다시 열지 않는다", () => {
    const state = completeCurrentMission(startSession());
    expect(sessionReducer(state, { type: "GO_BACK" })).toBe(state);
  });
});

describe("완료 이후 잠금과 재시작", () => {
  it("REPORT에서는 답을 바꾸는 행동이 모두 무시된다", () => {
    const state = completeAll(startSession());
    expect(state.step).toBe("REPORT");
    expect(sessionReducer(state, { type: "GO_NEXT" })).toBe(state);
    expect(sessionReducer(state, { type: "GO_BACK" })).toBe(state);
    expect(sessionReducer(state, { type: "SET_COMPARE", answer: "same" })).toBe(state);
    expect(sessionReducer(state, { type: "CONFIRM_EVIDENCE" })).toBe(state);
    expect(sessionReducer(state, { type: "START_REVISION" })).toBe(state);
  });

  it("RESTART는 새로운 초기 상태 객체를 만든다", () => {
    const state = completeAll(startSession());
    const restarted = sessionReducer(state, { type: "RESTART" });
    expect(restarted).not.toBe(state);
    expect(restarted.step).toBe("INTRO");
    expect(restarted.missionIndex).toBe(0);
    expect(restarted.responses["form-same-01"].outcome).toBeNull();
    expect(state.step).toBe("REPORT");
  });
});

describe("알 수 없는 입력 방어", () => {
  it("정의되지 않은 action은 상태를 바꾸지 않고 같은 참조를 돌려준다", () => {
    const state = startSession();
    const unknown = { type: "TIME_TRAVEL" } as never as SessionAction;
    expect(sessionReducer(state, unknown)).toBe(state);
  });

  it("잘못된 단계에서의 행동(예: COMPARE 단계의 타일 확정)은 무시한다", () => {
    const state = startSession();
    expect(sessionReducer(state, { type: "CONFIRM_ORDER" })).toBe(state);
    expect(sessionReducer(state, { type: "CHOOSE_FORM", formId: "AA" })).toBe(state);
  });
});
