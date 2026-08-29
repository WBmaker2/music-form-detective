import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { App } from "../../src/app/App";
import { MISSION_IDS, getMission } from "../../src/content/missions";

const FORM_NAME_REGEXES = [/A-A \(/, /A-B \(/, /A-B \(/, /A-B-A/, /A-B-A/, /A-B-A/];
const EVIDENCE_REGEXES = [
  /리듬과 음높이 흐름이 같아요/,
  /리듬이 달라요/,
  /음높이 흐름이 달라요/,
  /돌아왔어요/,
  /돌아왔어요/,
  /돌아왔어요/,
];

async function completeAllMissions(user: ReturnType<typeof userEvent.setup>) {
  const ordinals = ["첫 번째", "두 번째", "세 번째"];
  for (let missionIndex = 0; missionIndex < 6; missionIndex += 1) {
    const mission = getMission(MISSION_IDS[missionIndex]);
    await user.click(screen.getByRole("button", { name: "첫 번째 소리 듣기" }));
    await user.click(screen.getByRole("button", { name: "다음 소리 듣기" }));
    for (let slot = 1; slot < mission.clipIds.length; slot += 1) {
      await user.click(screen.getByRole("button", { name: `${ordinals[slot]} 소리 듣기` }));
    }
    await user.click(screen.getByRole("button", { name: "구간 비교하기" }));
    await user.click(screen.getByRole("button", { name: "다른 구간이에요" }));
    await user.click(screen.getByRole("button", { name: "배열하러 가기" }));
    if (mission.sequenceOptions.length > 1) {
      await user.click(screen.getByRole("radio", { name: /배열 1/ }));
      await user.click(screen.getByRole("button", { name: "근거 고르기" }));
      await user.click(screen.getByRole("button", { name: "근거 고르기" }));
    } else {
      await user.click(screen.getByRole("button", { name: "이 순서로 정했어요" }));
      await user.click(screen.getByRole("button", { name: "전체로 듣기" }));
      await user.click(screen.getByRole("button", { name: "근거 고르기" }));
    }
    await user.click(screen.getByRole("button", { name: FORM_NAME_REGEXES[missionIndex] }));
    await user.click(screen.getByRole("checkbox", { name: EVIDENCE_REGEXES[missionIndex] }));
    await user.click(screen.getByRole("button", { name: "형식 확인" }));
  }
}

describe("런타임 경계 (계획 §11)", () => {
  it("전체 학습 흐름 동안 외부 네트워크 요청이 0건이다", async () => {
    const networkCalls: string[] = [];

    const originalFetch = window.fetch.bind(window);
    window.fetch = ((input: RequestInfo | URL) => {
      networkCalls.push(`fetch:${String(input)}`);
      return Promise.reject(new Error("network disabled"));
    }) as typeof window.fetch;

    const originalOpen = XMLHttpRequest.prototype.open;
    const originalSend = XMLHttpRequest.prototype.send;
    XMLHttpRequest.prototype.open = function (this: XMLHttpRequest, _method: string, url: string | URL) {
      networkCalls.push(`xhr:${String(url)}`);
    } as typeof XMLHttpRequest.prototype.open;
    XMLHttpRequest.prototype.send = function (this: XMLHttpRequest) {
      networkCalls.push("xhr:send");
    } as typeof XMLHttpRequest.prototype.send;

    const OriginalWebSocket = window.WebSocket;
    class FakeWebSocket {
      static readonly instances: string[] = [];
      constructor(url: string) {
        FakeWebSocket.instances.push(url);
        networkCalls.push(`websocket:${url}`);
      }
      close() {}
    }
    (window as { WebSocket: unknown }).WebSocket = FakeWebSocket;

    const OriginalEventSource = window.EventSource;
    class FakeEventSource {
      constructor(url: string) {
        networkCalls.push(`eventsource:${url}`);
      }
      close() {}
    }
    (window as { EventSource: unknown }).EventSource = FakeEventSource;

    const originalSendBeacon = navigator.sendBeacon;
    Object.defineProperty(navigator, "sendBeacon", {
      configurable: true,
      value: (url: string) => {
        networkCalls.push(`beacon:${url}`);
        return true;
      },
    });

    try {
      const user = userEvent.setup();
      render(<App />);
      await user.click(screen.getByRole("button", { name: "탐정 활동 시작하기" }));
      await completeAllMissions(user);
      expect(screen.getByRole("heading", { name: "탐정 기록 보고서" })).toBeInTheDocument();
      expect(networkCalls).toEqual([]);
    } finally {
      window.fetch = originalFetch;
      XMLHttpRequest.prototype.open = originalOpen;
      XMLHttpRequest.prototype.send = originalSend;
      (window as { WebSocket: unknown }).WebSocket = OriginalWebSocket;
      (window as { EventSource: unknown }).EventSource = OriginalEventSource;
      Object.defineProperty(navigator, "sendBeacon", {
        configurable: true,
        value: originalSendBeacon,
      });
    }
  });

  it("전체 학습 흐름 동안 브라우저 저장소와 쿠키 사용이 0건이다", async () => {
    const storageCalls: string[] = [];
    const setItemSpies = [
      vi.spyOn(localStorage, "setItem"),
      vi.spyOn(sessionStorage, "setItem"),
      vi.spyOn(localStorage, "getItem"),
      vi.spyOn(sessionStorage, "getItem"),
      vi.spyOn(localStorage, "removeItem"),
      vi.spyOn(sessionStorage, "removeItem"),
    ];
    setItemSpies.forEach((spy) =>
      spy.mockImplementation(((...args: unknown[]) => {
        storageCalls.push(`${spy.mockName || "storage"}:${String(args[0])}`);
      }) as never),
    );

    let cookieWrites = 0;
    const cookieDescriptor = Object.getOwnPropertyDescriptor(Document.prototype, "cookie");
    if (cookieDescriptor?.set) {
      const originalSet = cookieDescriptor.set.bind(document);
      Object.defineProperty(document, "cookie", {
        configurable: true,
        get: () => "",
        set: (value: string) => {
          cookieWrites += 1;
          originalSet(value);
        },
      });
    }

    try {
      const user = userEvent.setup();
      render(<App />);
      await user.click(screen.getByRole("button", { name: "탐정 활동 시작하기" }));
      await completeAllMissions(user);
      expect(screen.getByRole("heading", { name: "탐정 기록 보고서" })).toBeInTheDocument();
      expect(storageCalls).toEqual([]);
      expect(cookieWrites).toBe(0);
    } finally {
      setItemSpies.forEach((spy) => spy.mockRestore());
      if (cookieDescriptor) {
        delete (document as { cookie?: unknown }).cookie;
      }
    }
  });

  it("자동 재생이 아닌 사용자 클릭으로만 소리가 난다", async () => {
    const playSpy = vi.spyOn(window.HTMLMediaElement.prototype, "play").mockResolvedValue(undefined);
    const user = userEvent.setup();
    render(<App />);
    expect(playSpy).not.toHaveBeenCalled();
    await user.click(screen.getByRole("button", { name: "탐정 활동 시작하기" }));
    expect(playSpy).not.toHaveBeenCalled();
    await user.click(screen.getByRole("button", { name: "첫 번째 소리 듣기" }));
    expect(playSpy).toHaveBeenCalledTimes(1);
    playSpy.mockRestore();
  });
});
