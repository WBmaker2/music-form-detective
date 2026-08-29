import { MISSIONS, getMission } from "../content/missions";
import {
  compareSections,
  deriveStructuralForm,
  evaluateEvidence,
  evaluateFormOrder,
  validateAudioManifest,
} from "./formEvaluator";
import type { AudioManifest, ClipMeta, FormMission, MissionId, SectionIdentity } from "./types";

function clip(id: string, section: ClipMeta["sectionIdentity"], overrides: Partial<ClipMeta> = {}): ClipMeta {
  return {
    id,
    fileName: `${id}.wav`,
    sectionIdentity: section,
    melodyPatternId: `mel-${section.toLowerCase()}`,
    rhythmPatternId: `rhy-${section.toLowerCase()}`,
    durationMs: 5000,
    sha256: "a".repeat(64),
    rightsStatus: "approved",
    ...overrides,
  };
}

function baseManifest(): AudioManifest {
  return {
    schemaVersion: 1,
    tempoBpm: 96,
    sampleRate: 44100,
    channels: 1,
    bitsPerSample: 16,
    durationMs: 5000,
    clips: [
      clip("clip-a1", "A1"),
      clip("clip-b1", "B1"),
      clip("clip-a2", "A2"),
      clip("clip-b2", "B2"),
      clip("clip-a3", "A3"),
      clip("clip-b3", "B3"),
    ],
  };
}

describe("AA 판정 4건", () => {
  it("same-01에서 [A1,A1]과 AA는 수용된다", () => {
    const result = evaluateFormOrder("AA", ["A1", "A1"], getMission("form-same-01"));
    expect(result.accepted).toBe(true);
    expect(result.form).toBe("AA");
    expect(result.repeatedSectionIds).toEqual(["A1"]);
  });

  it("같은 구간이 다른 식별자라도 AA 구조면 수용된다", () => {
    const result = evaluateFormOrder("AA", ["B1", "B1"], getMission("form-same-01"));
    expect(result.accepted).toBe(true);
  });

  it("AA와 AB를 모두 수용하는 미션에서 [A2,A2]+AA는 수용된다", () => {
    const mission: FormMission = { ...getMission("form-same-01"), acceptedFormIds: ["AA", "AB"] };
    const result = evaluateFormOrder("AA", ["A2", "A2"], mission);
    expect(result.accepted).toBe(true);
  });

  it("AA를 고렸지만 배열이 AB 구조면 거부된다", () => {
    const result = evaluateFormOrder("AA", ["A1", "B1"], getMission("form-same-01"));
    expect(result.accepted).toBe(false);
    expect(result.form).toBe("AB");
  });
});

describe("AB 판정 4건", () => {
  it("ab-03에서 [A1,B1]+AB는 수용된다", () => {
    const result = evaluateFormOrder("AB", ["A1", "B1"], getMission("form-ab-03"));
    expect(result.accepted).toBe(true);
    expect(result.evidenceKeys.length).toBeGreaterThan(0);
  });

  it("contrast-02에서 [A1,B1]+AB는 수용된다", () => {
    const result = evaluateFormOrder("AB", ["A1", "B1"], getMission("form-contrast-02"));
    expect(result.accepted).toBe(true);
    expect(result.evidenceKeys).toContain("ev-rhythm-differs");
    expect(result.evidenceKeys).toContain("ev-melody-differs");
  });

  it("뒤집힌 [B1,A1]+AB도 AB 구조로 수용된다", () => {
    const result = evaluateFormOrder("AB", ["B1", "A1"], getMission("form-ab-03"));
    expect(result.accepted).toBe(true);
  });

  it("AB를 고렸지만 배열이 AA 구조면 거부된다", () => {
    const result = evaluateFormOrder("AB", ["A1", "A1"], getMission("form-ab-03"));
    expect(result.accepted).toBe(false);
  });
});

describe("ABA 판정 6건", () => {
  it("aba-04에서 [A2,B2,A2]+ABA는 수용되고 반복 구간 A2를 알려 준다", () => {
    const result = evaluateFormOrder("ABA", ["A2", "B2", "A2"], getMission("form-aba-04"));
    expect(result.accepted).toBe(true);
    expect(result.repeatedSectionIds).toEqual(["A2"]);
    expect(result.evidenceKeys).toContain("ev-return-first");
  });

  it("choice-05의 ABA 배열은 수용된다", () => {
    const result = evaluateFormOrder("ABA", ["A2", "B2", "A2"], getMission("form-choice-05"));
    expect(result.accepted).toBe(true);
  });

  it("rebuild-06의 복원 배열 [A3,B3,A3]+ABA는 수용된다", () => {
    const result = evaluateFormOrder("ABA", ["A3", "B3", "A3"], getMission("form-rebuild-06"));
    expect(result.accepted).toBe(true);
  });

  it("다른 구간이라도 처음-끝이 같으면 ABA로 수용된다", () => {
    const result = evaluateFormOrder("ABA", ["B2", "A2", "B2"], getMission("form-aba-04"));
    expect(result.accepted).toBe(true);
    expect(result.repeatedSectionIds).toEqual(["B2"]);
  });

  it("ABA를 고렸지만 배열이 ABB 구조면 거부된다", () => {
    const result = evaluateFormOrder("ABA", ["A2", "B2", "B2"], getMission("form-aba-04"));
    expect(result.accepted).toBe(false);
    expect(result.form).toBe("ABB");
  });

  it("세 구간이 모두 다른 [A2,B2,A3]는 판정할 수 없다", () => {
    const result = evaluateFormOrder("ABA", ["A2", "B2", "A3"], getMission("form-aba-04"));
    expect(result.form).toBeNull();
    expect(result.accepted).toBe(false);
  });
});

describe("ABB 오분류 거부 4건", () => {
  it("choice-05에서 ABB 배열은 거부된다", () => {
    const result = evaluateFormOrder("ABB", ["A2", "B2", "B2"], getMission("form-choice-05"));
    expect(result.accepted).toBe(false);
    expect(result.form).toBe("ABB");
  });

  it("rebuild-06에서 섞인 표시 순서 [B3,A3,A3]+ABB는 거부된다", () => {
    const result = evaluateFormOrder("ABB", ["B3", "A3", "A3"], getMission("form-rebuild-06"));
    expect(result.accepted).toBe(false);
  });

  it("aba-04에서 ABB는 거부된다", () => {
    const result = evaluateFormOrder("ABB", ["A2", "B2", "B2"], getMission("form-aba-04"));
    expect(result.accepted).toBe(false);
  });

  it("구조는 ABB인데 ABA라고 고르면 거부된다", () => {
    const result = evaluateFormOrder("ABA", ["B3", "A3", "A3"], getMission("form-rebuild-06"));
    expect(result.accepted).toBe(false);
    expect(result.form).toBe("ABB");
  });
});

describe("유효 근거 8건", () => {
  it("same-01: 리듬·음높이 같음 근거", () => {
    expect(evaluateEvidence(["ev-same-rhythm-melody"], getMission("form-same-01").validEvidenceIds).accepted).toBe(true);
  });
  it("contrast-02: 리듬 차이 근거", () => {
    expect(evaluateEvidence(["ev-rhythm-differs"], getMission("form-contrast-02").validEvidenceIds).accepted).toBe(true);
  });
  it("contrast-02: 음높이 차이 근거", () => {
    expect(evaluateEvidence(["ev-melody-differs"], getMission("form-contrast-02").validEvidenceIds).accepted).toBe(true);
  });
  it("contrast-02: 두 근거를 함께 선택", () => {
    expect(
      evaluateEvidence(["ev-rhythm-differs", "ev-melody-differs"], getMission("form-contrast-02").validEvidenceIds)
        .accepted,
    ).toBe(true);
  });
  it("aba-04: 되돌아옴 근거", () => {
    expect(evaluateEvidence(["ev-return-first"], getMission("form-aba-04").validEvidenceIds).accepted).toBe(true);
  });
  it("choice-05: 되돌아옴+돌아오지 않음 근거", () => {
    expect(
      evaluateEvidence(["ev-return-first", "ev-no-return"], getMission("form-choice-05").validEvidenceIds).accepted,
    ).toBe(true);
  });
  it("rebuild-06: 되돌아옴+리듬 대조 근거", () => {
    expect(
      evaluateEvidence(["ev-return-first", "ev-rhythm-differs"], getMission("form-rebuild-06").validEvidenceIds)
        .accepted,
    ).toBe(true);
  });
  it("choice-05: 돌아오지 않음 근거만으로도 수용", () => {
    expect(evaluateEvidence(["ev-no-return"], getMission("form-choice-05").validEvidenceIds).accepted).toBe(true);
  });
});

describe("판단 보류와 잘못된 입력", () => {
  it("검수되지 않은 근거는 거부되고 어린이용 evidenceKeys는 비어 있다", () => {
    const result = evaluateEvidence(["ev-make-a-guess"], getMission("form-same-01").validEvidenceIds);
    expect(result.accepted).toBe(false);
    expect(result.evidenceKeys).toEqual([]);
  });

  it("근거를 하나도 고르지 않으면 거부된다", () => {
    expect(evaluateEvidence([], getMission("form-same-01").validEvidenceIds).accepted).toBe(false);
  });

  it("형식을 아직 고르지 않으면 판정하지 않는다", () => {
    const result = evaluateFormOrder(null, ["A1", "B1"], getMission("form-ab-03"));
    expect(result.form).toBe("AB");
    expect(result.accepted).toBe(false);
  });

  it("4구간 배열은 판정할 수 없다", () => {
    expect(deriveStructuralForm(["A1", "B1", "A2", "B2"])).toBeNull();
  });

  it("AAA 배열은 계획에 없는 형식이라 판정할 수 없다", () => {
    expect(deriveStructuralForm(["A1", "A1", "A1"])).toBeNull();
  });

  it("readonly 입력을 변경하지 않고 새 결과를 반환한다", () => {
    const order = Object.freeze(["A2", "B2", "A2"]) as readonly ("A2" | "B2" | "A2")[];
    const mission = Object.freeze({ ...getMission("form-aba-04") });
    expect(() => evaluateFormOrder("ABA", order, mission)).not.toThrow();
    expect(evaluateFormOrder("ABA", order, mission).accepted).toBe(true);
  });
});

describe("compareSections", () => {
  it("같은 구간 식별자는 같은 구간이다", () => {
    const comparison = compareSections(clip("clip-a1", "A1"), clip("clip-a1", "A1"));
    expect(comparison.sameSection).toBe(true);
    expect(comparison.sameRhythmPattern).toBe(true);
    expect(comparison.sameMelodyPattern).toBe(true);
  });

  it("A1과 B1은 리듬과 음높이가 모두 다르다", () => {
    const comparison = compareSections(clip("clip-a1", "A1"), clip("clip-b1", "B1"));
    expect(comparison.sameSection).toBe(false);
    expect(comparison.sameRhythmPattern).toBe(false);
    expect(comparison.sameMelodyPattern).toBe(false);
  });

  it("구간 식별자가 같으면 패턴 대조를 별도 필드로 보고한다", () => {
    const a = clip("clip-x", "A1");
    const b = clip("clip-y", "A1", { melodyPatternId: "mel-variant" });
    const comparison = compareSections(a, b);
    expect(comparison.sameRhythmPattern).toBe(true);
    expect(comparison.sameMelodyPattern).toBe(false);
    expect(comparison.sameSection).toBe(true);
  });

  it("음량·파일 길이·해시 차이만으로 다른 구간이 되지 않는다", () => {
    const a = clip("clip-a1", "A1");
    const b = clip("clip-a1", "A1", { durationMs: 4999, sha256: "b".repeat(64), fileName: "loud-a1.wav" });
    expect(compareSections(a, b).sameSection).toBe(true);
  });
});

describe("validateAudioManifest 거부 6건", () => {
  it("온전한 manifest는 통과한다", () => {
    expect(validateAudioManifest(baseManifest()).ok).toBe(true);
  });

  it("클립이 누락되면 거부한다", () => {
    const manifest = { ...baseManifest(), clips: baseManifest().clips.slice(0, 5) };
    expect(validateAudioManifest(manifest).ok).toBe(false);
  });

  it("빈 SHA-256은 거부한다", () => {
    const clips = baseManifest().clips.map((c, i) => (i === 1 ? { ...c, sha256: "" } : c));
    expect(validateAudioManifest({ ...baseManifest(), clips }).ok).toBe(false);
  });

  it("SHA-256 형식이 아니면 거부한다", () => {
    const clips = baseManifest().clips.map((c, i) => (i === 2 ? { ...c, sha256: "zz".repeat(32) } : c));
    expect(validateAudioManifest({ ...baseManifest(), clips }).ok).toBe(false);
  });

  it("미승인 음원은 거부한다", () => {
    const clips = baseManifest().clips.map((c, i) => (i === 3 ? { ...c, rightsStatus: "pending" as const } : c));
    expect(validateAudioManifest({ ...baseManifest(), clips }).ok).toBe(false);
  });

  it("2마디(5000ms)가 아니면 거부한다", () => {
    const clips = baseManifest().clips.map((c, i) => (i === 4 ? { ...c, durationMs: 4000 } : c));
    expect(validateAudioManifest({ ...baseManifest(), clips }).ok).toBe(false);
  });

  it("44.1kHz가 아니면 거부한다", () => {
    const clips = baseManifest().clips.map((c, i) => (i === 5 ? { ...c, durationMs: 5000, sha256: "c".repeat(64) } : c));
    const manifest = { ...baseManifest(), sampleRate: 22050, clips };
    expect(validateAudioManifest(manifest).ok).toBe(false);
  });
});

describe("여섯 미션 통합 재현", () => {
  it("컴포넌트 없이 순수 함수만으로 각 미션의 수용 결과를 재현한다", () => {
    const cases: Array<[MissionId, "AA" | "AB" | "ABA" | "ABB", SectionIdentity[]]> = [
      ["form-same-01", "AA", ["A1", "A1"]],
      ["form-contrast-02", "AB", ["A1", "B1"]],
      ["form-ab-03", "AB", ["A1", "B1"]],
      ["form-aba-04", "ABA", ["A2", "B2", "A2"]],
      ["form-choice-05", "ABA", ["A2", "B2", "A2"]],
      ["form-rebuild-06", "ABA", ["A3", "B3", "A3"]],
    ];
    for (const [missionId, form, order] of cases) {
      const mission = getMission(missionId);
      const orderResult = evaluateFormOrder(form, order, mission);
      const evidenceResult = evaluateEvidence(mission.validEvidenceIds.slice(0, 1), mission.validEvidenceIds);
      expect(orderResult.accepted).toBe(true);
      expect(evidenceResult.accepted).toBe(true);
    }
    expect(MISSIONS).toHaveLength(6);
  });
});
