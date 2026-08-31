import { expect, test, type Page } from "@playwright/test";

const FORM_NAME_REGEXES = [/A-A \(/, /A-B \(/, /A-B \(/, /A-B-A/, /A-B-A/, /A-B-A/];
const EVIDENCE_NAME_REGEXES = [
  /리듬과 음높이 흐름이 같아요/,
  /리듬이 달라요/,
  /음높이 흐름이 달라요/,
  /돌아왔어요/,
  /돌아왔어요/,
  /돌아왔어요/,
];

async function completeMission(page: Page, missionIndex: number): Promise<void> {
  const slots = [2, 2, 2, 3, 2, 3][missionIndex];
  const ordinals = ["첫 번째", "두 번째", "세 번째"];
  await page.getByRole("button", { name: "첫 번째 소리 듣기" }).click();
  await page.getByRole("button", { name: "다음 소리 듣기" }).click();
  for (let slot = 1; slot < slots; slot += 1) {
    await page.getByRole("button", { name: `${ordinals[slot]} 소리 듣기` }).click();
  }
  await page.getByRole("button", { name: "구간 비교하기" }).click();
  await page.getByRole("button", { name: "다른 구간이에요" }).click();
  await page.getByRole("button", { name: "배열하러 가기" }).click();
  const composeConfirm = page.getByRole("button", { name: "이 순서로 정했어요" });
  if (await composeConfirm.isVisible()) {
    await composeConfirm.click();
    await page.getByRole("button", { name: "전체로 듣기" }).click();
    await page.getByRole("button", { name: "근거 고르기" }).click();
  } else {
    await page.getByRole("radio", { name: /배열 1/ }).check();
    await page.getByRole("button", { name: "전체 듣기", exact: true }).last().click();
    await page.getByRole("button", { name: "근거 고르기" }).click();
  }
  await page.getByRole("button", { name: FORM_NAME_REGEXES[missionIndex] }).click();
  await page.getByRole("checkbox", { name: EVIDENCE_NAME_REGEXES[missionIndex] }).check();
  await page.getByRole("button", { name: "형식 확인" }).click();
}

test("여섯 미션을 모두 마치면 기록 보고서에 최초 판단과 근거가 남는다", async ({ page }) => {
  await page.goto("./");
  await expect(page.getByRole("heading", { name: "악곡 구조 탐정실" })).toBeVisible();
  await page.getByRole("button", { name: "탐정 활동 시작하기" }).click();

  for (let missionIndex = 0; missionIndex < 6; missionIndex += 1) {
    await completeMission(page, missionIndex);
  }

  await expect(page.getByRole("heading", { name: "탐정 기록 보고서" })).toBeVisible();
  await expect(page.getByText(/점수나 순위는 없어요/)).toBeVisible();
  await page.getByRole("button", { name: "인쇄하기" }).click();
  // 인쇄 대화상자는 페이지를 망가뜨리지 않는다
  await expect(page.getByRole("heading", { name: "탐정 기록 보고서" })).toBeVisible();
});

test("사용자가 누르기 전에는 오디오가 재생되지 않는다", async ({ page }) => {
  await page.addInitScript(() => {
    const globalWindow = window as typeof window & { __playCalls?: number };
    globalWindow.__playCalls = 0;
    const originalPlay = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function () {
      globalWindow.__playCalls = (globalWindow.__playCalls ?? 0) + 1;
      return originalPlay.apply(this);
    };
  });
  await page.goto("./");
  await expect(page.getByRole("button", { name: "탐정 활동 시작하기" })).toBeVisible();
  expect(await page.evaluate(() => (window as { __playCalls?: number }).__playCalls)).toBe(0);
  await page.getByRole("button", { name: "탐정 활동 시작하기" }).click();
  await page.getByRole("button", { name: "첫 번째 소리 듣기" }).click();
  expect(await page.evaluate(() => (window as { __playCalls?: number }).__playCalls)).toBe(1);
  await expect(page.getByText("소리가 나는 중이에요…")).toBeVisible();
});

test("오디오 로드에 실패하면 활동이 잠기고 어린이용 안내가 나타난다", async ({ page }) => {
  await page.route(/\.wav(\?.*)?$/, (route) => route.abort());
  await page.goto("./");
  await page.getByRole("button", { name: "탐정 활동 시작하기" }).click();
  await page.getByRole("button", { name: "첫 번째 소리 듣기" }).click();
  await expect(page.getByRole("alert")).toContainText("활동이 잠겼어요");
  await expect(page.getByRole("button", { name: "형식 확인" })).toHaveCount(0);
});
