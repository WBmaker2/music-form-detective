import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const distDir = join(process.cwd(), "dist");
const distReady = existsSync(join(distDir, "index.html"));

describe.skipIf(!distReady)("빌드 자산 (GitHub Pages 하위 경로 배포 계약)", () => {
  const readHtml = () => readFileSync(join(distDir, "index.html"), "utf8");

  it("index.html은 /music-form-detective/ base로 자산을 참조한다", () => {
    const html = readHtml();
    expect(html).toContain("/music-form-detective/");
    expect(html).not.toMatch(/(src|href)="\/(assets|favicon)/);
  });

  it("외부 URL 참조가 없다", () => {
    expect(readHtml()).not.toMatch(/https?:\/\//);
  });

  it("해시된 JS 자산과 WAV 음원이 dist에 포함된다", () => {
    const files = readdirSync(join(distDir, "assets"));
    expect(files.some((name) => /^index-[A-Za-z0-9_-]+\.js$/.test(name))).toBe(true);
    expect(files.filter((name) => name.endsWith(".wav"))).toHaveLength(6);
  });

  it("audio-manifest가 승인 상태로 번들에 포함된다", () => {
    const files = readdirSync(join(distDir, "assets"));
    const js = files
      .filter((name) => name.endsWith(".js"))
      .map((name) => readFileSync(join(distDir, "assets", name), "utf8"))
      .join("\n");
    expect(js).toMatch(/"?rightsStatus"?\s*:\s*"approved"/);
  });
});
