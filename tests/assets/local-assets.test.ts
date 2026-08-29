import { existsSync, readFileSync, readdirSync } from "node:fs";
import { createHash } from "node:crypto";
import { join } from "node:path";

const root = process.cwd();
const audioDir = join(root, "src", "assets", "audio");
const generatedDir = join(root, "src", "assets", "generated");

function sha256OfFile(path: string): string {
  return createHash("sha256").update(readFileSync(path)).digest("hex");
}

describe("오디오 권리 장부 1:1 대응", () => {
  const ledger = readFileSync(join(root, "docs", "audio-rights-ledger.md"), "utf8");

  it("장부의 모든 항목은 실제 WAV 파일과 SHA-256이 일치한다", () => {
    const rowPattern = /src\/assets\/audio\/([a-z0-9]+\.wav)\s*\|\s*([A-Z0-9]+)\s*\|\s*`([0-9a-f]{64})`/g;
    const entries = [...ledger.matchAll(rowPattern)];
    expect(entries.length).toBe(6);
    for (const [, fileName, section, sha] of entries) {
      const filePath = join(audioDir, fileName);
      expect(existsSync(filePath)).toBe(true);
      expect(sha256OfFile(filePath)).toBe(sha);
      expect(section).toMatch(/^[AB][123]$/);
    }
  });

  it("디렉터리의 모든 WAV는 장부에 기록되어 누락이 없다", () => {
    const wavFiles = readdirSync(audioDir).filter((name) => name.endsWith(".wav"));
    expect(wavFiles.length).toBe(6);
    for (const fileName of wavFiles) {
      expect(ledger).toContain(`src/assets/audio/${fileName}`);
    }
  });

  it("manifest의 SHA-256도 실제 파일과 일치한다", () => {
    const manifest = JSON.parse(readFileSync(join(audioDir, "audio-manifest.json"), "utf8")) as {
      clips: Array<{ fileName: string; sha256: string }>;
    };
    for (const clip of manifest.clips) {
      expect(sha256OfFile(join(audioDir, clip.fileName))).toBe(clip.sha256);
    }
  });
});

describe("이미지 권리 장부 1:1 대응", () => {
  const ledger = readFileSync(join(root, "docs", "image-rights-ledger.md"), "utf8");

  it("장부의 모든 이미지 항목은 실제 로컬 파일과 대응한다", () => {
    const rowPattern = /src\/assets\/generated\/([A-Za-z0-9._-]+)/g;
    const entries = [...ledger.matchAll(rowPattern)].map((match) => match[1]);
    expect(entries.length).toBeGreaterThanOrEqual(1);
    for (const fileName of entries) {
      expect(existsSync(join(generatedDir, fileName))).toBe(true);
    }
  });

  it("디렉터리의 모든 이미지는 장부에 기록되어 있다", () => {
    const files = readdirSync(generatedDir).filter((name) => !name.startsWith("."));
    for (const fileName of files) {
      expect(ledger).toContain(fileName);
    }
  });

  it("이미지 속에 글자나 정답을 암시하는 요소가 없다", () => {
    const files = readdirSync(generatedDir).filter((name) => name.endsWith(".svg"));
    for (const fileName of files) {
      const svg = readFileSync(join(generatedDir, fileName), "utf8");
      expect(svg).not.toMatch(/<text|<tspan|aria-label="[AB]"/);
    }
  });
});

describe("축소 모션 CSS 계약", () => {
  const motionCss = readFileSync(join(root, "src", "styles", "motion.css"), "utf8");

  it("prefers-reduced-motion에서 gi-pulse 애니메이션이 none이 되고 고정 외곽선으로 대체된다", () => {
    const mediaBlock = motionCss.match(/@media \(prefers-reduced-motion: reduce\)\s*\{[\s\S]*?\n\}/);
    expect(mediaBlock).not.toBeNull();
    const block = mediaBlock?.[0] ?? "";
    expect(block).toMatch(/\.gi-pulse\s*\{[^}]*animation:\s*none/);
    expect(block).toMatch(/\.gi-pulse\s*\{[^}]*outline:\s*3px solid/);
  });

  it("앱 안 줄이기 토글(mfd-reduce-motion)도 같은 대체를 제공한다", () => {
    expect(motionCss).toMatch(/html\.mfd-reduce-motion \.gi-pulse\s*\{[^}]*animation:\s*none/);
  });
});
