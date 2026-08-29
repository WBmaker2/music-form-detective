import { getMission, MISSION_IDS } from "../content/missions";
import { evaluateEvidence, evaluateFormOrder } from "../domain/formEvaluator";
import type {
  CompareAnswer,
  FormId,
  MissionAttempt,
  MissionId,
  MissionOutcome,
  SessionStep,
  SectionIdentity,
} from "../domain/types";

export const MISSION_STEPS: readonly SessionStep[] = [
  "LISTEN_A",
  "LISTEN_B",
  "COMPARE",
  "ORDER",
  "PLAY_ALL",
  "EVIDENCE",
];

export interface MissionResponse {
  readonly listenedSlots: readonly number[];
  readonly compareAnswer: CompareAnswer | null;
  readonly tileOrder: readonly SectionIdentity[];
  readonly orderConfirmed: boolean;
  readonly selectedSequenceId: string | null;
  readonly chosenFormId: FormId | null;
  readonly evidenceIds: readonly string[];
  readonly attempts: readonly MissionAttempt[];
  readonly revisionCount: number;
  readonly outcome: MissionOutcome | null;
}

export interface SessionState {
  readonly step: SessionStep;
  readonly missionIndex: number;
  readonly responses: Readonly<Record<MissionId, MissionResponse>>;
}

export type SessionAction =
  | { type: "START" }
  | { type: "GO_NEXT" }
  | { type: "GO_BACK" }
  | { type: "MARK_LISTENED"; slot: number }
  | { type: "SET_COMPARE"; answer: CompareAnswer }
  | { type: "MOVE_TILE"; from: number; to: number }
  | { type: "CONFIRM_ORDER" }
  | { type: "SELECT_SEQUENCE"; sequenceId: string }
  | { type: "CHOOSE_FORM"; formId: FormId }
  | { type: "TOGGLE_EVIDENCE"; evidenceId: string }
  | { type: "CONFIRM_EVIDENCE" }
  | { type: "START_REVISION" }
  | { type: "RESTART" };

function createResponse(mission: ReturnType<typeof getMission>): MissionResponse {
  return {
    listenedSlots: [],
    compareAnswer: null,
    tileOrder: [...mission.sequenceOptions[0].sectionIds],
    orderConfirmed: false,
    selectedSequenceId: null,
    chosenFormId: null,
    evidenceIds: [],
    attempts: [],
    revisionCount: 0,
    outcome: null,
  };
}

export function createInitialSessionState(): SessionState {
  const responses = {} as Record<MissionId, MissionResponse>;
  for (const missionId of MISSION_IDS) {
    responses[missionId] = createResponse(getMission(missionId));
  }
  return { step: "INTRO", missionIndex: 0, responses };
}

function currentMission(state: SessionState): ReturnType<typeof getMission> {
  return getMission(MISSION_IDS[state.missionIndex]);
}

function isSelectMode(mission: ReturnType<typeof getMission>): boolean {
  return mission.sequenceOptions.length > 1;
}

function updateResponse(state: SessionState, changes: Partial<MissionResponse>): SessionState {
  const missionId = MISSION_IDS[state.missionIndex];
  return {
    ...state,
    responses: {
      ...state.responses,
      [missionId]: { ...state.responses[missionId], ...changes },
    },
  };
}

function canLeaveStep(step: SessionStep, mission: ReturnType<typeof getMission>, response: MissionResponse): boolean {
  switch (step) {
    case "LISTEN_A":
      return response.listenedSlots.includes(0);
    case "LISTEN_B": {
      for (let slot = 1; slot < mission.clipIds.length; slot += 1) {
        if (!response.listenedSlots.includes(slot)) return false;
      }
      return true;
    }
    case "COMPARE":
      return response.compareAnswer !== null;
    case "ORDER":
      return response.orderConfirmed || response.selectedSequenceId !== null;
    case "PLAY_ALL":
      return true;
    default:
      return false;
  }
}

function resolveArrangement(
  mission: ReturnType<typeof getMission>,
  response: MissionResponse,
): readonly SectionIdentity[] {
  if (!isSelectMode(mission)) return response.tileOrder;
  return mission.sequenceOptions.find((option) => option.id === response.selectedSequenceId)?.sectionIds ?? [];
}

export function sessionReducer(state: SessionState, action: SessionAction): SessionState {
  switch (action.type) {
    case "START": {
      if (state.step !== "INTRO") return state;
      return { ...state, step: "LISTEN_A", missionIndex: 0 };
    }
    case "GO_NEXT": {
      const stepIndex = MISSION_STEPS.indexOf(state.step);
      if (stepIndex < 0 || state.step === "EVIDENCE") return state;
      if (!canLeaveStep(state.step, currentMission(state), state.responses[MISSION_IDS[state.missionIndex]])) {
        return state;
      }
      return { ...state, step: MISSION_STEPS[stepIndex + 1] };
    }
    case "GO_BACK": {
      const stepIndex = MISSION_STEPS.indexOf(state.step);
      if (stepIndex <= 0) return state;
      return { ...state, step: MISSION_STEPS[stepIndex - 1] };
    }
    case "MARK_LISTENED": {
      const mission = currentMission(state);
      const allowed =
        (state.step === "LISTEN_A" && action.slot === 0) ||
        (state.step === "LISTEN_B" && action.slot >= 1 && action.slot < mission.clipIds.length);
      if (!allowed) return state;
      const response = state.responses[MISSION_IDS[state.missionIndex]];
      if (response.listenedSlots.includes(action.slot)) return state;
      return updateResponse(state, { listenedSlots: [...response.listenedSlots, action.slot] });
    }
    case "SET_COMPARE": {
      if (state.step !== "COMPARE") return state;
      return updateResponse(state, { compareAnswer: action.answer });
    }
    case "MOVE_TILE": {
      if (state.step !== "ORDER") return state;
      const mission = currentMission(state);
      const response = state.responses[MISSION_IDS[state.missionIndex]];
      if (isSelectMode(mission) || response.orderConfirmed) return state;
      const { from, to } = action;
      const length = response.tileOrder.length;
      if (from === to || from < 0 || to < 0 || from >= length || to >= length) return state;
      const tileOrder = [...response.tileOrder];
      const moved = tileOrder[from];
      tileOrder[from] = tileOrder[to];
      tileOrder[to] = moved;
      return updateResponse(state, { tileOrder });
    }
    case "CONFIRM_ORDER": {
      if (state.step !== "ORDER" || isSelectMode(currentMission(state))) return state;
      return updateResponse(state, { orderConfirmed: true });
    }
    case "SELECT_SEQUENCE": {
      if (state.step !== "ORDER" || !isSelectMode(currentMission(state))) return state;
      const mission = currentMission(state);
      if (!mission.sequenceOptions.some((option) => option.id === action.sequenceId)) return state;
      return updateResponse(state, { selectedSequenceId: action.sequenceId });
    }
    case "CHOOSE_FORM": {
      if (state.step !== "EVIDENCE") return state;
      if (!currentMission(state).formChoices.includes(action.formId)) return state;
      return updateResponse(state, { chosenFormId: action.formId });
    }
    case "TOGGLE_EVIDENCE": {
      if (state.step !== "EVIDENCE") return state;
      const response = state.responses[MISSION_IDS[state.missionIndex]];
      const evidenceIds = response.evidenceIds.includes(action.evidenceId)
        ? response.evidenceIds.filter((id) => id !== action.evidenceId)
        : [...response.evidenceIds, action.evidenceId];
      return updateResponse(state, { evidenceIds });
    }
    case "CONFIRM_EVIDENCE": {
      if (state.step !== "EVIDENCE") return state;
      const mission = currentMission(state);
      const response = state.responses[MISSION_IDS[state.missionIndex]];
      const orderResult = evaluateFormOrder(response.chosenFormId, resolveArrangement(mission, response), mission);
      const evidenceResult = evaluateEvidence(response.evidenceIds, mission.validEvidenceIds);
      const accepted = orderResult.accepted && evidenceResult.accepted;
      const attempts: readonly MissionAttempt[] = [
        ...response.attempts,
        { formId: response.chosenFormId, evidenceIds: response.evidenceIds, accepted },
      ];
      if (!accepted && response.revisionCount === 0) {
        return updateResponse(state, { attempts });
      }
      const outcome: MissionOutcome = {
        status: accepted ? "confirmed" : "hold",
        formId: response.chosenFormId,
        evidenceIds: response.evidenceIds,
      };
      const withOutcome = updateResponse(state, { attempts, outcome });
      if (state.missionIndex >= MISSION_IDS.length - 1) {
        return { ...withOutcome, step: "REPORT" };
      }
      return { ...withOutcome, missionIndex: state.missionIndex + 1, step: "LISTEN_A" };
    }
    case "START_REVISION": {
      if (state.step !== "EVIDENCE") return state;
      const response = state.responses[MISSION_IDS[state.missionIndex]];
      const lastAttempt = response.attempts[response.attempts.length - 1];
      if (response.revisionCount !== 0 || !lastAttempt || lastAttempt.accepted) return state;
      return { ...updateResponse(state, { revisionCount: 1 }), step: "COMPARE" };
    }
    case "RESTART":
      return createInitialSessionState();
    default:
      return state;
  }
}
