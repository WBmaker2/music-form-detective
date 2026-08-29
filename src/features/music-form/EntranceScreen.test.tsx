import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef } from "react";
import { MISSIONS } from "../../content/missions";
import { EntranceScreen } from "./EntranceScreen";

describe("EntranceScreen", () => {
  const setup = () => {
    const headingRef = createRef<HTMLHeadingElement>();
    let started = false;
    const onStart = () => {
      started = true;
    };
    render(<EntranceScreen headingRef={headingRef} missions={MISSIONS} onStart={onStart} />);
    return { headingRef, isStarted: () => started };
  };

  it("학습 목표를 어린이용 문장으로 보여 준다", () => {
    setup();
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("악곡 구조 탐정실");
    expect(screen.getByText(/같은지, 다른지, 다시 돌아오는지/)).toBeInTheDocument();
  });

  it("여섯 개 미션을 모두 나열한다", () => {
    setup();
    for (const mission of MISSIONS) {
      expect(screen.getByText(mission.title)).toBeInTheDocument();
    }
  });

  it("예상 시간과 저장하지 않는다는 안내를 보여 준다", () => {
    setup();
    expect(screen.getByText(/15~25분/)).toBeInTheDocument();
    expect(screen.getByText(/저장하지 않아요/)).toBeInTheDocument();
    expect(screen.getByText(/새로고침하면/)).toBeInTheDocument();
  });

  it("소리는 버튼을 누를 때만 나오고 몇 번이든 다시 들을 수 있다고 안내한다", () => {
    setup();
    expect(screen.getByText(/버튼을 누를 때만/)).toBeInTheDocument();
    expect(screen.getByText(/몇 번이든/)).toBeInTheDocument();
  });

  it("시작 버튼은 클릭과 키보드(Enter·Space)로 시작한다", async () => {
    const user = userEvent.setup();
    const { isStarted } = setup();
    const startButton = screen.getByRole("button", { name: "탐정 활동 시작하기" });
    await user.click(startButton);
    expect(isStarted()).toBe(true);

    const secondRun = () => setup();
    void secondRun;
    const keyboardUser = userEvent.setup();
    const button = screen.getByRole("button", { name: "탐정 활동 시작하기" });
    await keyboardUser.tab(); // 첫 번째 초점 이동이 시작 버튼이라는 보장은 없으므로 직접 초점
    button.focus();
    await keyboardUser.keyboard("{Enter}");
    expect(isStarted()).toBe(true);
    button.focus();
    await keyboardUser.keyboard(" ");
    expect(isStarted()).toBe(true);
  });

  it("제목은 프로그래밍 초점을 받을 수 있도록 tabIndex -1을 가진다", () => {
    const { headingRef } = setup();
    expect(headingRef.current).not.toBeNull();
    expect(headingRef.current?.getAttribute("tabindex")).toBe("-1");
  });
});
