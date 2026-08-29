import type { FormMission, FormSequence, MissionId } from "../domain/types";

export const MISSION_IDS: readonly MissionId[] = [
  "form-same-01",
  "form-contrast-02",
  "form-ab-03",
  "form-aba-04",
  "form-choice-05",
  "form-rebuild-06",
];

export interface EvidenceOption {
  readonly id: string;
  readonly label: string;
}

/** 학생이 고를 수 있는 검수된 근거 목록 (어린이용 문구). */
export const EVIDENCE_CATALOG: readonly EvidenceOption[] = [
  { id: "ev-same-rhythm-melody", label: "두 구간의 리듬과 음높이 흐름이 같아요" },
  { id: "ev-rhythm-differs", label: "두 구간은 리듬이 달라요" },
  { id: "ev-melody-differs", label: "두 구간은 음높이 흐름이 달라요" },
  { id: "ev-return-first", label: "가운데 구간 뒤에 처음 구간이 돌아왔어요" },
  { id: "ev-no-return", label: "처음 구간이 다시 돌아오지 않았어요" },
];

function sequence(id: string, sectionIds: FormSequence["sectionIds"], form: FormSequence["form"]): FormSequence {
  return { id, sectionIds, form };
}

const MISSION_BY_ID: Readonly<Record<MissionId, FormMission>> = {
  "form-same-01": {
    id: "form-same-01",
    title: "같은 구간 찾기",
    prompt: "두 소리를 몇 번이고 들어 보고 같은 구간인지 찾아 보세요.",
    clipIds: ["clip-a1", "clip-a1"],
    sequenceOptions: [sequence("same-aa", ["A1", "A1"], "AA")],
    acceptedFormIds: ["AA"],
    formChoices: ["AA", "AB"],
    validEvidenceIds: ["ev-same-rhythm-melody"],
    sourceNote: "구현 계획 §4.1 고정 fixture — A1 동일 반복(AA), 2026-08-28",
    reviewStatus: "approved",
    misconceptionGuard: "소리가 조금 다르게 느껴져도 리듬과 음높이 흐름이 같으면 같은 구간이에요.",
  },
  "form-contrast-02": {
    id: "form-contrast-02",
    title: "달라진 점 찾기",
    prompt: "두 소리가 어떻게 달라졌는지 근거를 골라 보세요.",
    clipIds: ["clip-a1", "clip-b1"],
    sequenceOptions: [sequence("contrast-ab", ["A1", "B1"], "AB")],
    acceptedFormIds: ["AB"],
    formChoices: ["AA", "AB"],
    validEvidenceIds: ["ev-rhythm-differs", "ev-melody-differs"],
    sourceNote: "구현 계획 §4.1 고정 fixture — A1과 대조 B1, 2026-08-28",
    reviewStatus: "approved",
    misconceptionGuard: "악기 소리가 같게 느껴져도 리듬과 음높이 흐름을 다시 들어 보세요.",
  },
  "form-ab-03": {
    id: "form-ab-03",
    title: "A와 B 이어 붙이기",
    prompt: "두 구간을 A 다음 B 순서로 배열해 보세요.",
    clipIds: ["clip-a1", "clip-b1"],
    sequenceOptions: [sequence("ab-order", ["A1", "B1"], "AB")],
    acceptedFormIds: ["AB"],
    formChoices: ["AA", "AB"],
    validEvidenceIds: ["ev-rhythm-differs", "ev-melody-differs"],
    sourceNote: "구현 계획 §4.1 고정 fixture — A1 뒤 B1(AB), 2026-08-28",
    reviewStatus: "approved",
    misconceptionGuard: "두 구간이 다르면 틀린 게 아니에요. 대조는 구조의 재료예요.",
  },
  "form-aba-04": {
    id: "form-aba-04",
    title: "돌아온 구간 찾기",
    prompt: "세 구간을 듣고 처음 구간이 돌아오는 배열을 만들어 보세요.",
    clipIds: ["clip-a2", "clip-b2", "clip-a2"],
    sequenceOptions: [sequence("aba-order", ["A2", "B2", "A2"], "ABA")],
    acceptedFormIds: ["ABA"],
    formChoices: ["ABA", "ABB"],
    validEvidenceIds: ["ev-return-first"],
    sourceNote: "구현 계획 §4.1 고정 fixture — A2-B2-A2(ABA), 2026-08-28",
    reviewStatus: "approved",
    misconceptionGuard: "끝이 처음과 같은지는 악기 소리가 아니라 구간의 리듬과 음높이로 확인해요.",
  },
  "form-choice-05": {
    id: "form-choice-05",
    title: "두 배열 비교하기",
    prompt: "두 배열을 전체로 들어 보고 A가 돌아오는 배열을 골라 보세요.",
    clipIds: ["clip-a2", "clip-b2"],
    sequenceOptions: [
      sequence("choice-aba", ["A2", "B2", "A2"], "ABA"),
      sequence("choice-abb", ["A2", "B2", "B2"], "ABB"),
    ],
    acceptedFormIds: ["ABA"],
    formChoices: ["ABA", "ABB"],
    validEvidenceIds: ["ev-return-first", "ev-no-return"],
    sourceNote: "구현 계획 §4.1 고정 fixture — ABA·ABB 두 배열 비교, 2026-08-28",
    reviewStatus: "approved",
    misconceptionGuard: "여러 번 들어도 괜찮아요. 처음 구간이 돌아오는지에 집중해요.",
  },
  "form-rebuild-06": {
    id: "form-rebuild-06",
    title: "섞인 순서 복원하기",
    prompt: "섞인 세 소리를 듣고 원래 곡의 순서를 찾아 보세요.",
    clipIds: ["clip-b3", "clip-a3", "clip-a3"],
    sequenceOptions: [
      sequence("rebuild-aba", ["A3", "B3", "A3"], "ABA"),
      sequence("rebuild-abb", ["B3", "A3", "A3"], "ABB"),
    ],
    acceptedFormIds: ["ABA"],
    formChoices: ["ABA", "ABB"],
    validEvidenceIds: ["ev-return-first", "ev-rhythm-differs"],
    sourceNote: "구현 계획 §4.1 고정 fixture — 섞인 A3·B3·A3 복원, 2026-08-28",
    reviewStatus: "approved",
    misconceptionGuard: "섞인 순서를 그대로 믿지 말고, 처음으로 돌아오는 배열을 찾아 보세요.",
  },
};

export function getMission(id: MissionId): FormMission {
  return MISSION_BY_ID[id];
}

export const MISSIONS: readonly FormMission[] = MISSION_IDS.map(getMission);

export function getEvidenceLabel(evidenceId: string): string {
  return EVIDENCE_CATALOG.find((option) => option.id === evidenceId)?.label ?? evidenceId;
}

export const FORM_LABELS: Readonly<Record<string, string>> = {
  AA: "A-A (같은 구간 반복)",
  AB: "A-B (두 구간)",
  ABA: "A-B-A (돌아오는 구조)",
  ABB: "A-B-B (돌아오지 않는 구조)",
};
