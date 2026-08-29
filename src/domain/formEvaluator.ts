import type {
  ClipMeta,
  FormEvaluation,
  FormId,
  FormMission,
  SectionIdentity,
} from "./types";

export interface SectionComparison {
  readonly sameSection: boolean;
  readonly sameRhythmPattern: boolean;
  readonly sameMelodyPattern: boolean;
}

export interface EvidenceEvaluation {
  readonly accepted: boolean;
  readonly evidenceKeys: readonly string[];
}

export interface AudioManifestCheck {
  readonly ok: boolean;
  readonly problems: readonly string[];
}

const FORM_IDS: readonly FormId[] = ["AA", "AB", "ABA", "ABB"];
const SECTION_IDENTITIES: readonly SectionIdentity[] = ["A1", "B1", "A2", "B2", "A3", "B3"];

/** 구조별로 검수된 근거 힌트 (어린이용 근거 ID, missions.ts의 EVIDENCE_CATALOG와 대응). */
const STRUCTURAL_EVIDENCE: Readonly<Record<FormId, readonly string[]>> = {
  AA: ["ev-same-rhythm-melody"],
  AB: ["ev-rhythm-differs", "ev-melody-differs"],
  ABA: ["ev-return-first"],
  ABB: ["ev-no-return", "ev-rhythm-differs"],
};

export function compareSections(a: ClipMeta, b: ClipMeta): SectionComparison {
  return {
    sameSection: a.sectionIdentity === b.sectionIdentity,
    sameRhythmPattern: a.rhythmPatternId === b.rhythmPatternId,
    sameMelodyPattern: a.melodyPatternId === b.melodyPatternId,
  };
}

/** 구간 배열의 구조적 형식. 계획에 없는 배열(AAA, AAB, 4구간 등)은 null(판정 보류). */
export function deriveStructuralForm(order: readonly SectionIdentity[]): FormId | null {
  if (order.length === 2) {
    return order[0] === order[1] ? "AA" : "AB";
  }
  if (order.length === 3) {
    const [first, middle, last] = order;
    if (first === last && first !== middle) return "ABA";
    if (middle === last && first !== middle) return "ABB";
    return null;
  }
  return null;
}

function repeatedSections(order: readonly SectionIdentity[]): readonly SectionIdentity[] {
  const seen = new Set<SectionIdentity>();
  const repeated = new Set<SectionIdentity>();
  for (const id of order) {
    if (seen.has(id)) repeated.add(id);
    seen.add(id);
  }
  return [...repeated];
}

export function evaluateFormOrder(
  chosenForm: FormId | null,
  order: readonly SectionIdentity[],
  mission: FormMission,
): FormEvaluation {
  const form = deriveStructuralForm(order);
  const accepted =
    form !== null && chosenForm !== null && chosenForm === form && mission.acceptedFormIds.includes(chosenForm);
  return {
    accepted,
    form,
    repeatedSectionIds: repeatedSections(order),
    evidenceKeys: form === null ? [] : STRUCTURAL_EVIDENCE[form],
  };
}

export function evaluateEvidence(
  selectedEvidenceIds: readonly string[],
  validEvidenceIds: readonly string[],
): EvidenceEvaluation {
  const evidenceKeys = selectedEvidenceIds.filter((id) => validEvidenceIds.includes(id));
  return {
    accepted: selectedEvidenceIds.length > 0 && evidenceKeys.length === selectedEvidenceIds.length,
    evidenceKeys,
  };
}

export function validateAudioManifest(manifest: {
  readonly schemaVersion: number;
  readonly sampleRate: number;
  readonly durationMs: number;
  readonly clips: readonly ClipMeta[];
}): AudioManifestCheck {
  const problems: string[] = [];
  if (manifest.schemaVersion !== 1) problems.push("manifest 스키마 버전이 1이 아닙니다");
  if (manifest.sampleRate !== 44100) problems.push("샘플레이트가 44100Hz가 아닙니다");
  if (manifest.durationMs !== 5000) problems.push("클립 길이가 2마디(5000ms)가 아닙니다");
  if (manifest.clips.length !== 6) problems.push(`클립은 6개여야 합니다 (현재 ${manifest.clips.length}개)`);

  const seen = new Set<string>();
  for (const clip of manifest.clips) {
    if (seen.has(clip.id)) problems.push(`${clip.id}: 중복된 클립 ID`);
    seen.add(clip.id);
    if (!/^[0-9a-f]{64}$/.test(clip.sha256)) problems.push(`${clip.id}: SHA-256이 비었거나 형식이 아닙니다`);
    if (clip.rightsStatus !== "approved") problems.push(`${clip.id}: 승인되지 않은 음원입니다`);
    if (clip.durationMs !== manifest.durationMs) problems.push(`${clip.id}: 클립 길이가 manifest와 다릅니다`);
    if (!SECTION_IDENTITIES.includes(clip.sectionIdentity)) {
      problems.push(`${clip.id}: 알 수 없는 구간 식별자`);
    }
    if (clip.fileName.trim().length === 0) problems.push(`${clip.id}: 파일 이름이 비었습니다`);
  }

  return { ok: problems.length === 0, problems };
}

export { FORM_IDS as KNOWN_FORM_IDS };
