import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useReducer, useRef, useState, type ReactNode } from "react";
import { AUDIO_MANIFEST } from "../../audio/clipAssets";
import { MISSION_IDS, getMission } from "../../content/missions";
import { createInitialSessionState, sessionReducer, type SessionAction, type SessionState } from "../../app/sessionReducer";
import { ListeningWorkbench } from "./ListeningWorkbench";

function WorkbenchHarness({ initialState }: { readonly initialState?: SessionState }) {
  const [state, dispatch] = useReducer(sessionReducer, initialState ?? createInitialSessionState());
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

function DispatchSpyHarness({ state }: { readonly state: SessionState }) {
  const [current, setCurrent] = useState(state);
  const dispatch = (action: SessionAction) => setCurrent(sessionReducer(current, action));
  const headingRef = useRef<HTMLHeadingElement>(null);
  return <ListeningWorkbench state={current} dispatch={dispatch} headingRef={headingRef} manifest={AUDIO_MANIFEST} />;
}

function renderWorkbench(ui: ReactNode) {
  const playSpy = vi.spyOn(window.HTMLMediaElement.prototype, "play").mockResolvedValue(undefined);
  const result = render(ui);
  return { playSpy, ...result };
}

async function start(ui = <WorkbenchHarness />) {
  const view = renderWorkbench(ui);
  await userEvent.click(screen.getByRole("button", { name: "__start" }));
  return view;
}

async function listenAllSlots() {
  const user = userEvent.setup();
  await user.click(screen.getByRole("button", { name: "첫 번째 소리 듣기" }));
  await user.click(screen.getByRole("button", { name: "다음 소리 듣기" }));
  await user.click(screen.getByRole("button", { name: "두 번째 소리 듣기" }));
  await user.click(screen.getByRole("button", { name: "구간 비교하기" }));
}

async function answerCompare(answer: "같은 구간이에요" | "다른 구간이에요") {
  await userEvent.click(screen.getByRole("button", { name: answer }));
  await userEvent.click(screen.getByRole("button", { name: "배열하러 가기" }));
}

describe("듣기 단계", () => {
  it("사용자가 누르기 전에는 아무 소리도 재생되지 않는다", async () => {
    const { playSpy } = await start();
    expect(playSpy).not.toHaveBeenCalled();
    expect(screen.queryByText("소리가 나는 중이에요…")).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "첫 번째 소리 듣기" }));
    expect(playSpy).toHaveBeenCalledTimes(1);
    expect(screen.getByText("소리가 나는 중이에요…")).toBeInTheDocument();
    playSpy.mockRestore();
  });

  it("A와 B를 각각 들은 뒤에만 비교 단계가 열린다", async () => {
    await start();
    const user = userEvent.setup();
    expect(screen.getByRole("button", { name: "다음 소리 듣기" })).toBeDisabled();
    await user.click(screen.getByRole("button", { name: "첫 번째 소리 듣기" }));
    expect(screen.getByRole("button", { name: "다음 소리 듣기" })).toBeEnabled();
    await user.click(screen.getByRole("button", { name: "다음 소리 듣기" }));
    expect(screen.getByRole("button", { name: "구간 비교하기" })).toBeDisabled();
    await user.click(screen.getByRole("button", { name: "두 번째 소리 듣기" }));
    expect(screen.getByRole("button", { name: "구간 비교하기" })).toBeEnabled();
  });

  it("키보드(Enter)로도 재생 버튼이 같은 결과를 만든다", async () => {
    const { playSpy } = await start();
    const user = userEvent.setup();
    const playButton = screen.getByRole("button", { name: "첫 번째 소리 듣기" });
    playButton.focus();
    await user.keyboard("{Enter}");
    expect(playSpy).toHaveBeenCalledTimes(1);
    playSpy.mockRestore();
  });
});

describe("비교·배열·전체 재생 단계", () => {
  it("선택 상태는 체크·굵기·선택됨 텍스트와 aria-pressed로 함께 표시된다", async () => {
    await start();
    await listenAllSlots();
    const sameButton = screen.getByRole("button", { name: /같은 구간이에요/ });
    expect(sameButton).toHaveAttribute("aria-pressed", "false");
    await userEvent.click(sameButton);
    expect(sameButton).toHaveAttribute("aria-pressed", "true");
    expect(sameButton).toHaveTextContent("선택됨");
  });

  it("미션 0에서 같음 판단 뒤 AA 타일을 확정하고 전체 재생은 눌렀을 때만 난다", async () => {
    const { playSpy } = await start();
    const user = userEvent.setup();
    await listenAllSlots();
    await answerCompare("같은 구간이에요");
    expect(screen.getByRole("listitem", { name: "1번째 칸, 구간 A" })).toBeInTheDocument();
    expect(screen.getByRole("listitem", { name: "2번째 칸, 구간 A" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "전체로 듣기" })).toBeDisabled();
    await user.click(screen.getByRole("button", { name: "이 순서로 정했어요" }));
    expect(screen.getByRole("button", { name: "전체로 듣기" })).toBeEnabled();
    await user.click(screen.getByRole("button", { name: "전체로 듣기" }));
    expect(playSpy).toHaveBeenCalled();
    expect(screen.getByText("배열한 순서대로 소리가 나는 중이에요…")).toBeInTheDocument();
    playSpy.mockRestore();
  });

  it("타일을 왼쪽·오른쪽 버튼으로 이동할 수 있다", async () => {
    await start();
    const user = userEvent.setup();
    // 미션 0 완주
    await listenAllSlots();
    await answerCompare("같은 구간이에요");
    await user.click(screen.getByRole("button", { name: "이 순서로 정했어요" }));
    await user.click(screen.getByRole("button", { name: "전체로 듣기" }));
    await user.click(screen.getByRole("button", { name: "근거 고르기" }));
    await user.click(screen.getByRole("button", { name: /A-A/ }));
    await user.click(screen.getByRole("checkbox", { name: /리듬과 음높이 흐름이 같아요/ }));
    await user.click(screen.getByRole("button", { name: "형식 확인" }));
    // 미션 1(form-ab-03과 같은 A1·B1 구성): 타일 [A, B]
    await listenAllSlots();
    await answerCompare("다른 구간이에요");
    expect(screen.getByRole("listitem", { name: "1번째 칸, 구간 A" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "1번째 칸을 오른쪽으로 옮기기" }));
    expect(screen.getByRole("listitem", { name: "2번째 칸, 구간 A" })).toBeInTheDocument();
    expect(screen.getByRole("listitem", { name: "1번째 칸, 구간 B" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "2번째 칸을 왼쪽으로 옮기기" }));
    expect(screen.getByRole("listitem", { name: "1번째 칸, 구간 A" })).toBeInTheDocument();
  });
});

describe("근거·수정 단계", () => {
  it("형식과 근거를 고르고 확인하면 다음 미션으로 진행한다", async () => {
    await start();
    const user = userEvent.setup();
    await listenAllSlots();
    await answerCompare("같은 구간이에요");
    await user.click(screen.getByRole("button", { name: "이 순서로 정했어요" }));
    await user.click(screen.getByRole("button", { name: "전체로 듣기" }));
    await user.click(screen.getByRole("button", { name: "근거 고르기" }));
    await user.click(screen.getByRole("button", { name: /A-A/ }));
    const evidence = screen.getByRole("checkbox", { name: /리듬과 음높이 흐름이 같아요/ });
    await user.click(evidence);
    expect(evidence).toBeChecked();
    await user.click(screen.getByRole("button", { name: "형식 확인" }));
    expect(screen.getByRole("heading", { name: /달라진 점 찾기/ })).toBeInTheDocument();
  });

  it("현재 미션에 맞는 근거만 보여 준다", async () => {
    await start();
    const user = userEvent.setup();
    await listenAllSlots();
    await answerCompare("같은 구간이에요");
    await user.click(screen.getByRole("button", { name: "이 순서로 정했어요" }));
    await user.click(screen.getByRole("button", { name: "전체로 듣기" }));
    await user.click(screen.getByRole("button", { name: "근거 고르기" }));

    expect(screen.getAllByRole("checkbox")).toHaveLength(1);
    expect(screen.getByRole("checkbox", { name: /리듬과 음높이 흐름이 같아요/ })).toBeInTheDocument();
    expect(screen.queryByRole("checkbox", { name: /돌아오지 않았어요/ })).not.toBeInTheDocument();
  });

  it("거부되면 정답을 공개하지 않고 한 번의 수정 기회를 준다", async () => {
    await start();
    const user = userEvent.setup();
    await listenAllSlots();
    await answerCompare("같은 구간이에요");
    await user.click(screen.getByRole("button", { name: "이 순서로 정했어요" }));
    await user.click(screen.getByRole("button", { name: "전체로 듣기" }));
    await user.click(screen.getByRole("button", { name: "근거 고르기" }));
    await user.click(screen.getByRole("button", { name: /A-B/ }));
    await user.click(screen.getByRole("checkbox", { name: /리듬과 음높이 흐름이 같아요/ }));
    await user.click(screen.getByRole("button", { name: "형식 확인" }));
    const feedback = screen.getByRole("status");
    expect(feedback).toHaveTextContent("다시 들어 볼 수 있어요");
    expect(feedback).not.toHaveTextContent("정답");
    const feedbackHeading = screen.getByRole("heading", { name: "한 번 더 살펴볼까요?" });
    expect(feedbackHeading).toHaveFocus();
    await user.tab();
    expect(screen.getByRole("button", { name: "한 번 다시 고칠래요" })).toHaveFocus();
    await user.click(screen.getByRole("button", { name: "한 번 다시 고칠래요" }));
    expect(screen.getByText("두 소리는 어떤 관계인가요?")).toBeInTheDocument();
  });

  it("진행 표시는 현재 미션과 단계를 알려 준다", async () => {
    await start();
    expect(screen.getByText("미션 1 / 6")).toBeInTheDocument();
    expect(screen.getByRole("listitem", { name: "1단계: 첫 소리 듣기" })).toHaveAttribute("aria-current", "step");
  });
});

describe("선택형 미션", () => {
  it("두 배열 카드를 보여 주고 선택하면 근거 단계로 간다", async () => {
    const state = driveToChoiceOrder();
    renderWorkbench(<DispatchSpyHarness state={state} />);
    const user = userEvent.setup();
    const firstOption = screen.getByRole("radio", { name: /배열 1: A → B → A/ });
    const secondOption = screen.getByRole("radio", { name: /배열 2: A → B → B/ });
    expect(firstOption).not.toBeChecked();
    await user.click(secondOption);
    expect(secondOption).toBeChecked();
    expect(screen.getByRole("button", { name: "전체 듣기" })).toBeEnabled();
    await user.click(screen.getByRole("button", { name: "전체 듣기" }));
    expect(screen.getByRole("button", { name: "근거 고르기" })).toBeEnabled();
  });
});

describe("오디오 실패 잠금", () => {
  it("재생에 실패하면 활동을 잠그고 어린이용 안내를 보여 준다", async () => {
    render(<WorkbenchHarness />);
    const playSpy = vi
      .spyOn(window.HTMLMediaElement.prototype, "play")
      .mockRejectedValue(new Error("no audio device"));
    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: "__start" }));
    await user.click(screen.getByRole("button", { name: "첫 번째 소리 듣기" }));
    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent("활동이 잠겼어요");
    expect(screen.queryByRole("button", { name: "형식 확인" })).not.toBeInTheDocument();
    playSpy.mockRestore();
  });
});

// ---- 리듀서로 미션 4(choice-05)의 ORDER 단계까지 프로그래밍 방식 전진 ----
function driveToChoiceOrder(): SessionState {
  const forms = ["AA", "AB", "AB", "ABA"] as const;
  const evidences = ["ev-same-rhythm-melody", "ev-rhythm-differs", "ev-rhythm-differs", "ev-return-first"] as const;
  let state = sessionReducer(createInitialSessionState(), { type: "START" });
  for (let missionIndex = 0; missionIndex < 4; missionIndex += 1) {
    const clipCount = getMission(MISSION_IDS[missionIndex]).clipIds.length;
    state = sessionReducer(state, { type: "MARK_LISTENED", slot: 0 });
    state = sessionReducer(state, { type: "GO_NEXT" });
    for (let slot = 1; slot < clipCount; slot += 1) {
      state = sessionReducer(state, { type: "MARK_LISTENED", slot });
      state = sessionReducer(state, { type: "GO_NEXT" });
    }
    state = sessionReducer(state, { type: "SET_COMPARE", answer: "different" });
    state = sessionReducer(state, { type: "GO_NEXT" });
    state = sessionReducer(state, { type: "CONFIRM_ORDER" });
    state = sessionReducer(state, { type: "GO_NEXT" });
    state = sessionReducer(state, { type: "GO_NEXT" });
    state = sessionReducer(state, { type: "CHOOSE_FORM", formId: forms[missionIndex] });
    state = sessionReducer(state, { type: "TOGGLE_EVIDENCE", evidenceId: evidences[missionIndex] });
    state = sessionReducer(state, { type: "CONFIRM_EVIDENCE" });
  }
  state = sessionReducer(state, { type: "MARK_LISTENED", slot: 0 });
  state = sessionReducer(state, { type: "GO_NEXT" });
  state = sessionReducer(state, { type: "MARK_LISTENED", slot: 1 });
  state = sessionReducer(state, { type: "GO_NEXT" });
  state = sessionReducer(state, { type: "SET_COMPARE", answer: "different" });
  state = sessionReducer(state, { type: "GO_NEXT" });
  return state; // 미션 4 ORDER
}
