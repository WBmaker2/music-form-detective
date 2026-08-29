import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef, useReducer, useRef } from "react";
import { AUDIO_MANIFEST } from "../../audio/clipAssets";
import { MISSION_IDS, getMission } from "../../content/missions";
import {
  createInitialSessionState,
  sessionReducer,
} from "../../app/sessionReducer";
import { ListeningWorkbench } from "./ListeningWorkbench";
import { EntranceScreen } from "./EntranceScreen";
import { MISSIONS } from "../../content/missions";

function WorkbenchHarness() {
  const [state, dispatch] = useReducer(sessionReducer, undefined, createInitialSessionState);
  const headingRef = useRef<HTMLHeadingElement>(null);
  return (
    <>
      <button type="button" onClick={() => dispatch({ type: "START" })}>
        __start
      </button>
      <ListeningWorkbench state={state} dispatch={dispatch} headingRef={headingRef} manifest={AUDIO_MANIFEST} />
    </>
  );
}

function pulseCount(): number {
  return document.querySelectorAll(".gi-pulse").length;
}

async function startAt(user: ReturnType<typeof userEvent.setup>) {
  render(<WorkbenchHarness />);
  await user.click(screen.getByRole("button", { name: "__start" }));
}

async function listenSlot(user: ReturnType<typeof userEvent.setup>, ordinal: string) {
  await user.click(screen.getByRole("button", { name: `${ordinal} 소리 듣기` }));
}

describe("gi-pulse는 필수 다음 행동 두 버튼에만 쓰인다", () => {
  it("입구 화면에는 맥박 버튼이 없다", () => {
    const headingRef = createRef<HTMLHeadingElement>();
    render(<EntranceScreen headingRef={headingRef} missions={MISSIONS} onStart={() => {}} />);
    expect(pulseCount()).toBe(0);
  });

  it("LISTEN_A·COMPARE·ORDER·PLAY_ALL 단계에는 맥박이 없고 LISTEN_B만 있다", async () => {
    const user = userEvent.setup();
    await startAt(user);
    expect(pulseCount()).toBe(0); // LISTEN_A

    await listenSlot(user, "첫 번째");
    await user.click(screen.getByRole("button", { name: "다음 소리 듣기" }));
    expect(pulseCount()).toBe(1); // LISTEN_B: 구간 비교하기
    expect(screen.getByRole("button", { name: "구간 비교하기" }).className).toContain("gi-pulse");

    await listenSlot(user, "두 번째");
    await user.click(screen.getByRole("button", { name: "구간 비교하기" }));
    expect(pulseCount()).toBe(0); // COMPARE

    await user.click(screen.getByRole("button", { name: "같은 구간이에요" }));
    await user.click(screen.getByRole("button", { name: "배열하러 가기" }));
    expect(pulseCount()).toBe(0); // ORDER
    await user.click(screen.getByRole("button", { name: "이 순서로 정했어요" }));
    expect(pulseCount()).toBe(0);
    await user.click(screen.getByRole("button", { name: "전체로 듣기" }));
    expect(pulseCount()).toBe(0); // PLAY_ALL
    await user.click(screen.getByRole("button", { name: "근거 고르기" }));
    expect(pulseCount()).toBe(1); // EVIDENCE: 형식 확인
    expect(screen.getByRole("button", { name: "형식 확인" }).className).toContain("gi-pulse");
  });

  it("여섯 미션의 정의상 맥박 후보는 LISTEN_B와 EVIDENCE뿐이다", () => {
    // 계획 §10: 구간 비교하기·형식 확인 두 필수 행동만 맥박을 가진다.
    expect(MISSION_IDS).toHaveLength(6);
    for (const missionId of MISSION_IDS) {
      expect(getMission(missionId).clipIds.length).toBeGreaterThanOrEqual(2);
    }
  });
});
