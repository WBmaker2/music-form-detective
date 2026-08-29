import { readFileSync } from "node:fs";
import { join } from "node:path";
import { MISSIONS } from "./missions";
import { validateMissionManifestLinks, validateMissions } from "./validateContent";
import type { AudioManifest, FormMission } from "../domain/types";

const audioDir = join(process.cwd(), "src", "assets", "audio");

function readManifest(): AudioManifest {
  return JSON.parse(readFileSync(join(audioDir, "audio-manifest.json"), "utf8")) as AudioManifest;
}

function cloneMissions(): FormMission[] {
  return JSON.parse(JSON.stringify(MISSIONS)) as FormMission[];
}

describe("validateMissions", () => {
  it("검수된 고정 미션은 문제 없이 통과한다", () => {
    expect(validateMissions(MISSIONS)).toEqual([]);
  });

  it("미션 수가 6이 아니면 실패한다", () => {
    expect(validateMissions(MISSIONS.slice(0, 5)).length).toBeGreaterThan(0);
  });

  it("미션 ID가 중복되면 실패한다", () => {
    const broken = cloneMissions();
    broken[1] = { ...broken[1], id: broken[0].id };
    expect(validateMissions(broken).length).toBeGreaterThan(0);
  });

  it("sourceNote가 비면 실패한다", () => {
    const broken = cloneMissions();
    broken[2] = { ...broken[2], sourceNote: "  " };
    expect(validateMissions(broken).length).toBeGreaterThan(0);
  });

  it("misconceptionGuard가 비면 실패한다", () => {
    const broken = cloneMissions();
    broken[3] = { ...broken[3], misconceptionGuard: "" };
    expect(validateMissions(broken).length).toBeGreaterThan(0);
  });

  it("알 수 없는 검수 상태면 실패한다", () => {
    const broken = cloneMissions();
    (broken[0] as { reviewStatus: string }).reviewStatus = "draft";
    expect(validateMissions(broken).length).toBeGreaterThan(0);
  });

  it("acceptedFormIds가 비면 실패한다", () => {
    const broken = cloneMissions();
    broken[4] = { ...broken[4], acceptedFormIds: [] };
    expect(validateMissions(broken).length).toBeGreaterThan(0);
  });

  it("알 수 없는 근거 ID를 참조하면 실패한다", () => {
    const broken = cloneMissions();
    broken[1] = { ...broken[1], validEvidenceIds: ["ev-unknown-guess"] };
    expect(validateMissions(broken).length).toBeGreaterThan(0);
  });

  it("복수 해법이 필요한 미션의 근거가 1개뿐이면 실패한다", () => {
    const broken = cloneMissions();
    broken[1] = { ...broken[1], validEvidenceIds: ["ev-rhythm-differs"] };
    expect(validateMissions(broken).length).toBeGreaterThan(0);
  });

  it("배열 옵션의 form이 구조와 어긋나면 실패한다", () => {
    const broken = cloneMissions();
    broken[0] = {
      ...broken[0],
      sequenceOptions: [{ ...broken[0].sequenceOptions[0], form: "AB" }],
    };
    expect(validateMissions(broken).length).toBeGreaterThan(0);
  });

  it("형식 선택지에 수용 형식이 없으면 실패한다", () => {
    const broken = cloneMissions();
    broken[4] = { ...broken[4], formChoices: ["AA", "AB"] };
    expect(validateMissions(broken).length).toBeGreaterThan(0);
  });
});

describe("validateMissionManifestLinks", () => {
  it("검수된 manifest와 미션은 서로 온전히 연결된다", () => {
    expect(validateMissionManifestLinks(MISSIONS, readManifest())).toEqual([]);
  });

  it("존재하지 않는 clipId를 참조하면 실패한다", () => {
    const broken = cloneMissions();
    broken[0] = { ...broken[0], clipIds: ["clip-a1", "clip-zz"] };
    expect(validateMissionManifestLinks(broken, readManifest()).length).toBeGreaterThan(0);
  });

  it("미승인 음원이면 실패한다", () => {
    const manifest = readManifest();
    const brokenManifest: AudioManifest = {
      ...manifest,
      clips: manifest.clips.map((clip, index) => (index === 0 ? { ...clip, rightsStatus: "pending" as const } : clip)),
    };
    expect(validateMissionManifestLinks(MISSIONS, brokenManifest).length).toBeGreaterThan(0);
  });

  it("미션에 필요한 클립이 manifest에 없으면 실패한다", () => {
    const manifest = readManifest();
    const brokenManifest: AudioManifest = { ...manifest, clips: manifest.clips.slice(0, 5) };
    expect(validateMissionManifestLinks(MISSIONS, brokenManifest).length).toBeGreaterThan(0);
  });

  it("빈 SHA-256이면 실패한다", () => {
    const manifest = readManifest();
    const brokenManifest: AudioManifest = {
      ...manifest,
      clips: manifest.clips.map((clip, index) => (index === 2 ? { ...clip, sha256: "" } : clip)),
    };
    expect(validateMissionManifestLinks(MISSIONS, brokenManifest).length).toBeGreaterThan(0);
  });
});
