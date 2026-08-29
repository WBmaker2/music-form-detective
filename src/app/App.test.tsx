import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { App } from "./App";
import { ErrorBoundary } from "./ErrorBoundary";
import type { AudioManifest } from "../domain/types";
import manifestJson from "../assets/audio/audio-manifest.json";

function brokenManifest(): AudioManifest {
  const manifest = manifestJson as unknown as AudioManifest;
  return {
    ...manifest,
    clips: manifest.clips.map((clip, index) => (index === 0 ? { ...clip, rightsStatus: "pending" as const } : clip)),
  };
}

describe("App 앱 셸", () => {
  it("입구를 렌더링하고 시작하면 새 단계 제목으로 초점을 옮긴다", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole("button", { name: "탐정 활동 시작하기" }));
    const missionHeading = screen.getByRole("heading", { name: /같은 구간 찾기/ });
    expect(document.activeElement).toBe(missionHeading);
  });

  it("업데이트 내역은 모든 단계 헤더에서 열고 닫으면 초점이 돌아온다", async () => {
    const user = userEvent.setup();
    render(<App />);
    const historyButton = screen.getByRole("button", { name: "업데이트 내역" });
    await user.click(historyButton);
    const dialog = screen.getByRole("dialog", { name: "업데이트 내역" });
    expect(dialog).toBeInTheDocument();
    expect(screen.getByText("2026-08-28 — 구현 계획 확정")).toBeInTheDocument();
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(document.activeElement).toBe(historyButton);
  });

  it("승인되지 않은 manifest면 활동을 잠그고 시작할 수 없다", () => {
    render(<App manifest={brokenManifest()} />);
    expect(screen.getByRole("heading", { name: "활동이 잠겼어요" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "탐정 활동 시작하기" })).not.toBeInTheDocument();
  });

  it("글자 크기 도구는 aria-pressed로 현재 상태를 알려 준다", async () => {
    const user = userEvent.setup();
    render(<App />);
    const largerButton = screen.getByRole("button", { name: "글자 크게" });
    expect(largerButton).toHaveAttribute("aria-pressed", "false");
    await user.click(largerButton);
    expect(largerButton).toHaveAttribute("aria-pressed", "true");
    expect(document.documentElement.classList.contains("mfd-text-large")).toBe(true);
  });
});

describe("ErrorBoundary", () => {
  it("렌더링 오류 시 기술 정보 없이 어린이용 안내를 보여 준다", () => {
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});
    function Broken(): never {
      throw new Error("secret stack detail");
    }
    render(
      <ErrorBoundary>
        <Broken />
      </ErrorBoundary>,
    );
    expect(screen.getByText("활동을 다시 불러오지 못했어요.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "처음부터 다시 하기" })).toBeInTheDocument();
    expect(screen.queryByText(/secret stack detail/)).not.toBeInTheDocument();
    consoleError.mockRestore();
  });
});
