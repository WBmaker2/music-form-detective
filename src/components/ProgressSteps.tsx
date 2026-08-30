import type { SessionStep } from "../domain/types";
import { CheckIcon } from "./Icons";

const STEP_LABELS: readonly (readonly [SessionStep, string])[] = [
  ["LISTEN_A", "첫 소리 듣기"],
  ["LISTEN_B", "다음 소리 듣기"],
  ["COMPARE", "비교하기"],
  ["ORDER", "배열하기"],
  ["PLAY_ALL", "전체 듣기"],
  ["EVIDENCE", "근거 고르기"],
];

interface ProgressStepsProps {
  readonly missionIndex: number;
  readonly step: SessionStep;
}

export function ProgressSteps({ missionIndex, step }: ProgressStepsProps) {
  const currentIndex = STEP_LABELS.findIndex(([key]) => key === step);
  return (
    <div className="mfd-progress">
      <p className="mfd-progress-mission">
        <strong>미션 {missionIndex + 1} / 6</strong>
      </p>
      <ol className="mfd-progress-steps">
        {STEP_LABELS.map(([key, label], index) => (
          <li
            key={key}
            aria-label={`${index + 1}단계: ${label}`}
            aria-current={key === step ? "step" : undefined}
            className={`mfd-progress-step${key === step ? " is-current" : ""}${
              currentIndex >= 0 && index < currentIndex ? " is-done" : ""
            }`}
          >
            <span className="mfd-progress-dot" aria-hidden="true">
              {index < currentIndex ? <CheckIcon size={14} /> : index + 1}
            </span>
            <span className="mfd-progress-label">{label}</span>
            <span className="mfd-progress-state" aria-hidden="true">
              {key === step ? "현재" : index < currentIndex ? "완료" : ""}
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}
