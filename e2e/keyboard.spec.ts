import { expect, test } from "@playwright/test";

test("키보드만으로 한 미션의 재생·비교·배열·근거를 끝낸다", async ({ page }) => {
  await page.goto("./");
  const startButton = page.getByRole("button", { name: "탐정 활동 시작하기" });
  await startButton.focus();
  await page.keyboard.press("Enter");

  // LISTEN_A: 재생 → 다음
  const playFirst = page.getByRole("button", { name: "첫 번째 소리 듣기" });
  await playFirst.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByText("소리가 나는 중이에요…")).toBeVisible();
  const nextButton = page.getByRole("button", { name: "다음 소리 듣기" });
  await nextButton.focus();
  await page.keyboard.press("Enter");

  // LISTEN_B: 재생 → 구간 비교하기
  const playSecond = page.getByRole("button", { name: "두 번째 소리 듣기" });
  await playSecond.focus();
  await page.keyboard.press("Enter");
  const compareButton = page.getByRole("button", { name: "구간 비교하기" });
  await expect(compareButton).toBeEnabled();
  await compareButton.focus();
  await page.keyboard.press("Enter");

  // COMPARE: 같은 구간 선택(포커스된 첫 선택 버튼) → 배열하러 가기
  const sameButton = page.getByRole("button", { name: /같은 구간이에요/ });
  await sameButton.focus();
  await page.keyboard.press("Enter");
  await expect(sameButton).toHaveAttribute("aria-pressed", "true");
  const goOrder = page.getByRole("button", { name: "배열하러 가기" });
  await expect(goOrder).toBeEnabled();
  await goOrder.focus();
  await page.keyboard.press("Enter");

  // ORDER: 순서 확정 (Space로도 눌린다)
  const confirmOrder = page.getByRole("button", { name: "이 순서로 정했어요" });
  await confirmOrder.focus();
  await page.keyboard.press("Space");
  await expect(page.getByText("순서를 정했어요", { exact: true })).toBeVisible();
  const goPlayAll = page.getByRole("button", { name: "전체로 듣기" });
  await goPlayAll.focus();
  await page.keyboard.press("Enter");

  // PLAY_ALL → 근거 고르기
  const goEvidence = page.getByRole("button", { name: "근거 고르기" });
  await goEvidence.focus();
  await page.keyboard.press("Enter");

  // EVIDENCE: Tab으로 근거 체크박스까지 이동해 Space로 선택
  const evidenceCheckbox = page.getByRole("checkbox", { name: /리듬과 음높이 흐름이 같아요/ });
  await evidenceCheckbox.focus();
  await page.keyboard.press("Space");
  await expect(evidenceCheckbox).toBeChecked();

  const formButton = page.getByRole("button", { name: /A-A \(/ });
  await formButton.focus();
  await page.keyboard.press("Enter");
  await expect(formButton).toHaveAttribute("aria-pressed", "true");

  await page.getByRole("button", { name: "형식 확인" }).focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("heading", { name: /달라진 점 찾기/ })).toBeVisible();
});

test("업데이트 내역 대화상자도 키보드로 열고 닫을 수 있다", async ({ page }) => {
  await page.goto("./");
  await page.getByRole("button", { name: "업데이트 내역" }).focus();
  await page.keyboard.press("Enter");
  const dialog = page.getByRole("dialog", { name: "업데이트 내역" });
  await expect(dialog).toBeVisible();
  await expect(dialog).toContainText("2026-08-28 — 구현 계획 확정");
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await expect(page.getByRole("button", { name: "업데이트 내역" })).toBeFocused();
});
