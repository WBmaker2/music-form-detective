import { expect, test } from "@playwright/test";

test.use({ viewport: { width: 320, height: 568 } });

test("320px 화면에서 입구와 학습 화면이 가로로 넘치지 않는다", async ({ page }) => {
  await page.goto("./");
  await expect(page.getByRole("heading", { name: "악곡 구조 탐정실" })).toBeVisible();
  const entranceOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(entranceOverflow).toBeLessThanOrEqual(0);

  await page.getByRole("button", { name: "탐정 활동 시작하기" }).click();
  await expect(page.getByRole("button", { name: "첫 번째 소리 듣기" })).toBeVisible();
  const workbenchOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(workbenchOverflow).toBeLessThanOrEqual(0);

  const playVisible = await page.getByRole("button", { name: "첫 번째 소리 듣기" }).isVisible();
  expect(playVisible).toBe(true);
});

test.describe("축소 모션", () => {
  test("맥박 애니메이션이 고정 외곽선으로 대체된다", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("./");
    await page.getByRole("button", { name: "탐정 활동 시작하기" }).click();
    await page.getByRole("button", { name: "첫 번째 소리 듣기" }).click();
    await page.getByRole("button", { name: "다음 소리 듣기" }).click();

    const pulseButton = page.getByRole("button", { name: "구간 비교하기" });
    await expect(pulseButton).toBeVisible();
    const animationName = await pulseButton.evaluate((element) => getComputedStyle(element).animationName);
    expect(animationName).toBe("none");
    const outlineWidth = await pulseButton.evaluate((element) => getComputedStyle(element).outlineWidth);
    expect(outlineWidth).toBe("3px");

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });
});
