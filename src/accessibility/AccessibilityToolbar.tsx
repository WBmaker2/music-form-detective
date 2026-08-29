import { useEffect, useState } from "react";

type TextSize = "base" | "large" | "xlarge";

export function AccessibilityToolbar() {
  const [textSize, setTextSize] = useState<TextSize>("base");
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("mfd-text-large", textSize === "large");
    root.classList.toggle("mfd-text-xlarge", textSize === "xlarge");
    root.classList.toggle("mfd-reduce-motion", reduceMotion);
    return () => {
      root.classList.remove("mfd-text-large", "mfd-text-xlarge", "mfd-reduce-motion");
    };
  }, [textSize, reduceMotion]);

  return (
    <div className="mfd-a11y-toolbar" role="group" aria-label="화면 도우미">
      <button
        type="button"
        className="mfd-button mfd-button-ghost"
        aria-pressed={textSize === "large"}
        onClick={() => setTextSize(textSize === "large" ? "base" : "large")}
      >
        글자 크게
      </button>
      <button
        type="button"
        className="mfd-button mfd-button-ghost"
        aria-pressed={textSize === "xlarge"}
        onClick={() => setTextSize(textSize === "xlarge" ? "base" : "xlarge")}
      >
        글자 더 크게
      </button>
      <button
        type="button"
        className="mfd-button mfd-button-ghost"
        aria-pressed={reduceMotion}
        onClick={() => setReduceMotion((value) => !value)}
      >
        애니메이션 줄이기
      </button>
    </div>
  );
}
