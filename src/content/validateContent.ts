import { EVIDENCE_CATALOG, MISSION_IDS } from "./missions";
import type { AudioManifest, FormId, FormMission, ReviewStatus, SectionIdentity } from "../domain/types";

export interface ContentProblem {
  readonly code: string;
  readonly detail: string;
}

const REVIEW_STATUSES: readonly ReviewStatus[] = ["pending", "approved"];
const FORM_IDS: readonly FormId[] = ["AA", "AB", "ABA", "ABB"];
const SECTION_IDENTITIES: readonly SectionIdentity[] = ["A1", "B1", "A2", "B2", "A3", "B3"];
const MULTI_EVIDENCE_MISSION_IDS: readonly string[] = ["form-contrast-02", "form-ab-03", "form-rebuild-06"];

function isNonEmpty(value: string): boolean {
  return value.trim().length > 0;
}

function formMatchesStructure(sectionIds: readonly SectionIdentity[], form: FormId): boolean {
  const first = sectionIds[0];
  const last = sectionIds[sectionIds.length - 1];
  if (sectionIds.length === 2) {
    return form === (first === last ? "AA" : "AB");
  }
  if (sectionIds.length === 3) {
    const middle = sectionIds[1];
    if (first === last && first !== middle) return form === "ABA";
    if (middle === last && first !== middle) return form === "ABB";
    return false;
  }
  return false;
}

export function validateMissions(missions: readonly FormMission[]): readonly ContentProblem[] {
  const problems: ContentProblem[] = [];
  const push = (code: string, detail: string) => problems.push({ code, detail });

  if (missions.length !== 6) {
    push("mission-count", `미션은 정확히 6개여야 합니다 (현재 ${missions.length}개)`);
  }
  const missionIds = missions.map((mission) => mission.id);
  if (missions.length === 6 && missionIds.some((id, index) => id !== MISSION_IDS[index])) {
    push("mission-order", "미션 ID가 계획의 고정 순서와 다릅니다");
  }
  if (new Set(missionIds).size !== missionIds.length) {
    push("mission-id-duplicate", "미션 ID가 중복됩니다");
  }

  const optionIds = missions.flatMap((mission) => mission.sequenceOptions.map((option) => option.id));
  if (new Set(optionIds).size !== optionIds.length) {
    push("sequence-id-duplicate", "배열 옵션 ID가 중복됩니다");
  }

  for (const mission of missions) {
    const label = mission.id || "(id 없음)";
    if (!isNonEmpty(mission.title)) push("title-empty", `${label}: 제목이 비었습니다`);
    if (!isNonEmpty(mission.prompt)) push("prompt-empty", `${label}: 지시문이 비었습니다`);
    if (!isNonEmpty(mission.sourceNote)) push("source-note-empty", `${label}: sourceNote가 비었습니다`);
    if (!isNonEmpty(mission.misconceptionGuard)) {
      push("misconception-guard-empty", `${label}: misconceptionGuard가 비었습니다`);
    }
    if (!REVIEW_STATUSES.includes(mission.reviewStatus)) {
      push("review-status-invalid", `${label}: 검수 상태 '${String(mission.reviewStatus)}'는 허용되지 않습니다`);
    }
    if (mission.clipIds.length < 2 || mission.clipIds.length > 3) {
      push("clip-count-invalid", `${label}: 듣기 클립은 2~3개여야 합니다`);
    }
    if (mission.sequenceOptions.length < 1) {
      push("sequence-options-empty", `${label}: 배열 옵션이 없습니다`);
    }
    if (mission.acceptedFormIds.length < 1 || mission.acceptedFormIds.some((form) => !FORM_IDS.includes(form))) {
      push("accepted-form-invalid", `${label}: 수용 형식이 비었거나 알 수 없습니다`);
    }
    if (
      mission.formChoices.length < 1 ||
      mission.formChoices.some((form) => !FORM_IDS.includes(form)) ||
      mission.acceptedFormIds.some((form) => !mission.formChoices.includes(form))
    ) {
      push("form-choices-invalid", `${label}: 형식 선택지가 수용 형식을 포함하지 않습니다`);
    }
    if (mission.validEvidenceIds.length < 1) {
      push("evidence-empty", `${label}: 검수된 근거가 없습니다`);
    }
    for (const evidenceId of mission.validEvidenceIds) {
      if (!EVIDENCE_CATALOG.some((option) => option.id === evidenceId)) {
        push("evidence-unknown", `${label}: 알 수 없는 근거 '${evidenceId}'`);
      }
    }
    if (MULTI_EVIDENCE_MISSION_IDS.includes(mission.id) && mission.validEvidenceIds.length < 2) {
      push("evidence-single-answer", `${label}: 복수 해법 미션은 근거가 2개 이상이어야 합니다`);
    }
    for (const option of mission.sequenceOptions) {
      if (option.sectionIds.length < 2 || option.sectionIds.length > 3) {
        push("sequence-length-invalid", `${label}/${option.id}: 배열 길이는 2~3이어야 합니다`);
        continue;
      }
      if (!FORM_IDS.includes(option.form)) {
        push("sequence-form-unknown", `${label}/${option.id}: 알 수 없는 형식 '${String(option.form)}'`);
        continue;
      }
      if (!formMatchesStructure(option.sectionIds, option.form)) {
        push("sequence-structure-mismatch", `${label}/${option.id}: form이 구간 배열 구조와 어긋납니다`);
      }
    }
  }

  return problems;
}

export function validateMissionManifestLinks(
  missions: readonly FormMission[],
  manifest: AudioManifest,
): readonly ContentProblem[] {
  const problems: ContentProblem[] = [];
  const push = (code: string, detail: string) => problems.push({ code, detail });

  if (manifest.schemaVersion !== 1) {
    push("manifest-schema", `manifest 스키마 버전이 1이 아닙니다 (${String(manifest.schemaVersion)})`);
  }
  if (manifest.clips.length !== 6) {
    push("manifest-clip-count", `manifest 클립은 6개여야 합니다 (현재 ${manifest.clips.length}개)`);
  }
  if (manifest.durationMs !== 5000) {
    push("manifest-duration", `manifest 길이는 5000ms여야 합니다 (${String(manifest.durationMs)})`);
  }

  const clipById = new Map(manifest.clips.map((clip) => [clip.id, clip]));
  for (const clip of manifest.clips) {
    if (!/^[0-9a-f]{64}$/.test(clip.sha256)) {
      push("manifest-sha-empty", `${clip.id}: SHA-256이 비었거나 형식이 아닙니다`);
    }
    if (clip.rightsStatus !== "approved") {
      push("manifest-rights-not-approved", `${clip.id}: 승인되지 않은 음원입니다 (${String(clip.rightsStatus)})`);
    }
    if (clip.durationMs !== manifest.durationMs) {
      push("manifest-clip-duration", `${clip.id}: 클립 길이가 manifest와 다릅니다`);
    }
    if (!SECTION_IDENTITIES.includes(clip.sectionIdentity)) {
      push("manifest-section-unknown", `${clip.id}: 알 수 없는 구간 식별자 '${String(clip.sectionIdentity)}'`);
    }
  }

  for (const mission of missions) {
    const missionSections = new Set<SectionIdentity>();
    for (const clipId of mission.clipIds) {
      const clip = clipById.get(clipId);
      if (!clip) {
        push("mission-clip-missing", `${mission.id}: manifest에 없는 클립 '${clipId}'`);
        continue;
      }
      missionSections.add(clip.sectionIdentity);
    }
    for (const option of mission.sequenceOptions) {
      for (const sectionId of option.sectionIds) {
        if (!missionSections.has(sectionId)) {
          push("mission-section-missing", `${mission.id}/${option.id}: 이 미션 클립에 없는 구간 '${sectionId}'`);
        }
      }
    }
  }

  return problems;
}
