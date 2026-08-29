import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { join } from "node:path";
import { MISSIONS, MISSION_IDS } from "./missions";
import type { AudioManifest } from "../domain/types";

const audioDir = join(process.cwd(), "src", "assets", "audio");

function readManifest(): AudioManifest {
  return JSON.parse(readFileSync(join(audioDir, "audio-manifest.json"), "utf8")) as AudioManifest;
}

describe("고정 미션 콘텐츠 계약", () => {
  it("정확히 6개 미션을 계획 순서대로 제공한다", () => {
    expect(MISSIONS).toHaveLength(6);
    expect(MISSIONS.map((mission) => mission.id)).toEqual([...MISSION_IDS]);
    expect(MISSION_IDS).toEqual([
      "form-same-01",
      "form-contrast-02",
      "form-ab-03",
      "form-aba-04",
      "form-choice-05",
      "form-rebuild-06",
    ]);
  });

  it("미션 ID와 배열 옵션 ID는 유일하다", () => {
    const missionIds = new Set(MISSIONS.map((mission) => mission.id));
    expect(missionIds.size).toBe(MISSIONS.length);
    const optionIds = MISSIONS.flatMap((mission) => mission.sequenceOptions.map((option) => option.id));
    expect(new Set(optionIds).size).toBe(optionIds.length);
  });

  it("모든 미션은 어린이용 문구와 검수 메타데이터를 가진다", () => {
    for (const mission of MISSIONS) {
      expect(mission.title.trim().length).toBeGreaterThan(0);
      expect(mission.prompt.trim().length).toBeGreaterThan(0);
      expect(mission.sourceNote.trim().length).toBeGreaterThan(0);
      expect(mission.misconceptionGuard.trim().length).toBeGreaterThan(0);
      expect(["pending", "approved"]).toContain(mission.reviewStatus);
    }
  });

  it("모든 clipId는 승인 manifest의 클립과 대응한다", () => {
    const manifest = readManifest();
    const manifestIds = manifest.clips.map((clip) => clip.id);
    for (const mission of MISSIONS) {
      expect(mission.clipIds.length).toBeGreaterThanOrEqual(2);
      expect(mission.clipIds.length).toBeLessThanOrEqual(3);
      for (const clipId of mission.clipIds) {
        expect(manifestIds).toContain(clipId);
      }
    }
  });

  it("manifest는 승인 상태의 유효한 SHA-256과 2마디 길이를 기록한다", () => {
    const manifest = readManifest();
    expect(manifest.clips).toHaveLength(6);
    for (const clip of manifest.clips) {
      expect(clip.sha256).toMatch(/^[0-9a-f]{64}$/);
      expect(clip.rightsStatus).toBe("approved");
      expect(clip.durationMs).toBe(5000);
      expect(clip.sampleRate).toBe(44100);
    }
  });

  it("manifest의 SHA-256은 실제 WAV 파일과 일치한다", () => {
    const manifest = readManifest();
    for (const clip of manifest.clips) {
      const bytes = readFileSync(join(audioDir, clip.fileName));
      expect(createHash("sha256").update(bytes).digest("hex")).toBe(clip.sha256);
    }
  });

  it("각 배열 옵션의 form은 구간 배열 구조와 일치한다", () => {
    for (const mission of MISSIONS) {
      for (const option of mission.sequenceOptions) {
        const [first, ...rest] = option.sectionIds;
        const last = rest[rest.length - 1];
        if (option.sectionIds.length === 2) {
          expect(["AA", "AB"]).toContain(option.form);
          if (first === last) expect(option.form).toBe("AA");
          else expect(option.form).toBe("AB");
        } else {
          expect(["ABA", "ABB"]).toContain(option.form);
          if (first === last) expect(option.form).toBe("ABA");
          else expect(option.form).toBe("ABB");
        }
      }
    }
  });

  it("정답 하나를 강요할 수 없는 미션은 검수된 복수 해법을 가진다", () => {
    const multiEvidenceIds = ["form-contrast-02", "form-ab-03", "form-rebuild-06"];
    for (const mission of MISSIONS) {
      if (multiEvidenceIds.includes(mission.id)) {
        expect(mission.validEvidenceIds.length).toBeGreaterThanOrEqual(2);
      }
    }
  });

  it("같은 미션 안의 clip 구간과 배열 옵션 구간이 일치한다", () => {
    const manifest = readManifest();
    const sectionOf = new Map(manifest.clips.map((clip) => [clip.id, clip.sectionIdentity]));
    for (const mission of MISSIONS) {
      const clipSections = new Set(mission.clipIds.map((clipId) => sectionOf.get(clipId)));
      for (const option of mission.sequenceOptions) {
        for (const sectionId of option.sectionIds) {
          expect(clipSections.has(sectionId)).toBe(true);
        }
      }
    }
  });
});
