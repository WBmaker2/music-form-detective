export type MissionId =
  | "form-same-01"
  | "form-contrast-02"
  | "form-ab-03"
  | "form-aba-04"
  | "form-choice-05"
  | "form-rebuild-06";

export type SectionIdentity = "A1" | "B1" | "A2" | "B2" | "A3" | "B3";

export type FormId = "AA" | "AB" | "ABA" | "ABB";

export type ReviewStatus = "pending" | "approved";

export interface NoteEvent {
  readonly midiNote: number;
  readonly beats: 0.5 | 1 | 2;
}

export interface ApprovedPattern {
  readonly id: SectionIdentity;
  readonly notes: readonly NoteEvent[];
  readonly tempoBpm: 96;
  readonly sampleRate: 44100;
  readonly durationMs: 5000;
}

export interface ClipMeta {
  readonly id: string;
  readonly fileName: string;
  readonly sectionIdentity: SectionIdentity;
  readonly melodyPatternId: string;
  readonly rhythmPatternId: string;
  readonly durationMs: number;
  readonly sha256: string;
  readonly rightsStatus: ReviewStatus;
}

export interface AudioManifest {
  readonly schemaVersion: number;
  readonly tempoBpm: number;
  readonly sampleRate: number;
  readonly channels: number;
  readonly bitsPerSample: number;
  readonly durationMs: number;
  readonly clips: readonly ClipMeta[];
}

export interface FormSequence {
  readonly id: string;
  readonly sectionIds: readonly SectionIdentity[];
  readonly form: FormId;
}

export interface FormMission {
  readonly id: MissionId;
  readonly title: string;
  readonly prompt: string;
  readonly clipIds: readonly string[];
  readonly sequenceOptions: readonly FormSequence[];
  readonly acceptedFormIds: readonly FormId[];
  readonly formChoices: readonly FormId[];
  readonly validEvidenceIds: readonly string[];
  readonly sourceNote: string;
  readonly reviewStatus: ReviewStatus;
  readonly misconceptionGuard: string;
}

export interface FormEvaluation {
  readonly accepted: boolean;
  readonly form: FormId | null;
  readonly repeatedSectionIds: readonly SectionIdentity[];
  readonly evidenceKeys: readonly string[];
}

export type SessionStep =
  | "INTRO"
  | "LISTEN_A"
  | "LISTEN_B"
  | "COMPARE"
  | "ORDER"
  | "PLAY_ALL"
  | "EVIDENCE"
  | "REPORT";

export type CompareAnswer = "same" | "different";

export interface MissionAttempt {
  readonly formId: FormId | null;
  readonly evidenceIds: readonly string[];
  readonly accepted: boolean;
}

export interface MissionOutcome {
  readonly status: "confirmed" | "hold";
  readonly formId: FormId | null;
  readonly evidenceIds: readonly string[];
}
