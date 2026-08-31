import type { FormMission, MissionAttempt } from "../../domain/types";
import type { Ref } from "react";

interface FeedbackPanelProps {
  readonly mission: FormMission;
  readonly lastAttempt: MissionAttempt | null;
  readonly revisionCount: number;
  readonly onRevise: () => void;
  readonly headingRef: Ref<HTMLHeadingElement>;
}

/** 오답 뒤에도 정답을 공개하지 않고 근거 확인과 한 번의 수정 기회만 제공한다(계획 Task 5). */
export function FeedbackPanel({ mission, lastAttempt, revisionCount, onRevise, headingRef }: FeedbackPanelProps) {
  if (!lastAttempt || lastAttempt.accepted) return null;
  return (
    <div className="mfd-feedback" role="status">
      <h2 ref={headingRef} tabIndex={-1}>
        한 번 더 살펴볼까요?
      </h2>
      <p>지금 기록이 검수된 근거와 어긋나는 것 같아요. 소리를 다시 들어 볼 수 있어요.</p>
      <p className="mfd-feedback-hint">들을 때 힌트: {mission.misconceptionGuard}</p>
      {revisionCount === 0 ? (
        <button type="button" className="mfd-button mfd-button-primary" onClick={onRevise}>
          한 번 다시 고칠래요
        </button>
      ) : (
        <p>수정 기회를 다 썼어요. 기록은 그대로 남고, 선생님과 함께 다시 들어 보세요.</p>
      )}
    </div>
  );
}
