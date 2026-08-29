#!/usr/bin/env node
// 공개 배포 URL에서 실제 학습 흐름을 375px로 완주하고 콘솔 오류 0건을 확인한다.
// 사용: node scripts/verify-live.mjs [base-url]
import { chromium } from "playwright";

const BASE_URL = process.argv[2] ?? "https://wbmaker2.github.io/music-form-detective/";
const consoleErrors = [];
const pageErrors = [];
const failedRequests = [];
const abortedAudioRequests = [];

const FORM_NAME_REGEXES = [/A-A \(/, /A-B \(/, /A-B \(/, /A-B-A/, /A-B-A/, /A-B-A/];
const EVIDENCE_NAME_REGEXES = [
  /리듬과 음높이 흐름이 같아요/,
  /리듬이 달라요/,
  /음높이 흐름이 달라요/,
  /돌아왔어요/,
  /돌아왔어요/,
  /돌아왔어요/,
];
const SLOTS_PER_MISSION = [2, 2, 2, 3, 2, 3];
const ORDINALS = ["첫 번째", "두 번째", "세 번째"];

const browser = await chromium.launch();
try {
  const context = await browser.newContext({ viewport: { width: 375, height: 812 } });
  const page = await context.newPage();
  page.on("console", (message) => {
    if (message.type() === "error") consoleErrors.push(message.text());
  });
  page.on("pageerror", (error) => pageErrors.push(String(error)));
  page.on("requestfailed", (request) => {
    const url = request.url();
    const errorText = request.failure()?.errorText ?? "";
    // 미션 전환 시 의도된 pause()로 진행 중이던 오디오 다운로드는 중단될 수 있다(정상).
    if (errorText === "net::ERR_ABORTED" && url.endsWith(".wav")) {
      abortedAudioRequests.push(url);
      return;
    }
    failedRequests.push(`${url} ${errorText}`);
  });

  await page.goto(BASE_URL, { waitUntil: "networkidle" });
  const title = await page.title();
  const favicon = await page.evaluate(() => document.querySelector('link[rel="icon"]')?.getAttribute("href"));
  const overflow = () =>
    page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

  if (!title.includes("악곡 구조 탐정실")) throw new Error(`제목 확인 실패: ${title}`);

  await page.getByRole("button", { name: "탐정 활동 시작하기" }).click();

  for (let missionIndex = 0; missionIndex < 6; missionIndex += 1) {
    await page.getByRole("button", { name: "첫 번째 소리 듣기" }).click();
    await page.getByRole("button", { name: "다음 소리 듣기" }).click();
    for (let slot = 1; slot < SLOTS_PER_MISSION[missionIndex]; slot += 1) {
      await page.getByRole("button", { name: `${ORDINALS[slot]} 소리 듣기` }).click();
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
      await page.getByRole("button", { name: "근거 고르기" }).click();
      await page.getByRole("button", { name: "근거 고르기" }).click();
    }
    await page.getByRole("button", { name: FORM_NAME_REGEXES[missionIndex] }).click();
    await page.getByRole("checkbox", { name: EVIDENCE_NAME_REGEXES[missionIndex] }).check();
    await page.getByRole("button", { name: "형식 확인" }).click();
    if ((await overflow()) > 0) throw new Error(`미션 ${missionIndex + 1}에서 가로 넘침 발생`);
  }

  await page.getByRole("heading", { name: "탐정 기록 보고서" }).waitFor();
  const reportRows = await page.getByRole("heading", { level: 2 }).count();

  if (consoleErrors.length > 0) throw new Error(`콘솔 오류: ${consoleErrors.join(" | ")}`);
  if (pageErrors.length > 0) throw new Error(`페이지 오류: ${pageErrors.join(" | ")}`);
  if (failedRequests.length > 0) throw new Error(`실패 요청: ${failedRequests.join(" | ")}`);
  if ((await overflow()) > 0) throw new Error("보고서 화면에서 가로 넘침 발생");

  console.log(`제목: ${title}`);
  console.log(`favicon: ${favicon}`);
  console.log(`보고서 미션 행: ${reportRows}`);
  console.log(`의도적으로 중단된 오디오 요청: ${abortedAudioRequests.length}건`);
  console.log("라이브 검증 통과 — 콘솔 오류 0건, 페이지 오류 0건, 실패 요청 0건, 가로 넘침 0px");
} finally {
  await browser.close();
}
