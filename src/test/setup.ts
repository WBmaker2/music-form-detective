import "@testing-library/jest-dom/vitest";

// jsdom은 미디어 재생 API가 없으므로 테스트에서 안전한 스텁을 제공한다.
if (typeof window !== "undefined") {
  window.HTMLMediaElement.prototype.load = () => {};
  window.HTMLMediaElement.prototype.play = () => Promise.resolve();
  window.HTMLMediaElement.prototype.pause = () => {};
}

if (!Element.prototype.scrollIntoView) {
  Element.prototype.scrollIntoView = () => {};
}
