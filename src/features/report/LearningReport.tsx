import { useState, type Ref } from "react";
import { FORM_LABELS, MISSION_IDS, getMission, getEvidenceLabel } from "../../content/missions";
import type { SessionAction, SessionState } from "../../app/sessionReducer";
import { ModalDialog } from "../../components/ModalDialog";
import { CheckIcon } from "../../components/Icons";
import { TileRow } from "../music-form/StepPanels";
import "./print.css";

interface LearningReportProps {
  readonly state: SessionState;
  readonly dispatch: (action: SessionAction) => void;
  readonly headingRef: Ref<HTMLHeadingElement>;
}

function outcomeSentence(status: "confirmed" | "hold" | undefined, attemptCount: number): string {
  if (status === "confirmed") {
    return attemptCount > 1 ? "한 번 고쳐서 확정했어요" : "처음 판단을 그대로 확정했어요";
  }
  if (status === "hold") {
    return "판단 보류 — 확신이 들 때까지 결정하지 않았어요. 선생님과 함께 다시 들어 보세요.";
  }
  return "아직 끝내지 않았어요";
}

export function LearningReport({ state, dispatch, headingRef }: LearningReportProps) {
  const [detailsOpenId, setDetailsOpenId] = useState<string | null>(null);
  const [restartAsked, setRestartAsked] = useState(false);
  const confirmedCount = MISSION_IDS.filter((missionId) => state.responses[missionId].outcome?.status === "confirmed").length;
  const holdCount = MISSION_IDS.filter((missionId) => state.responses[missionId].outcome?.status === "hold").length;

  return (
    <section className="mfd-report" aria-labelledby="mfd-report-heading">
      <h1 id="mfd-report-heading" ref={headingRef} tabIndex={-1}>
        탐정 기록 보고서
      </h1>
      <p className="mfd-report-note">
        내 생각의 변화를 기록해요. 점수나 순위는 없어요. 이 기록은 이 화면에만 있고 어디에도 저장되지
        않아요.
      </p>
      <div className="mfd-report-summary" role="status">
        <span className="mfd-summary-mark" aria-hidden="true">
          <CheckIcon size={18} />
        </span>
        <p>
          여섯 미션을 모두 살펴봤어요. <strong>확정 {confirmedCount}개</strong> · 보류 {holdCount}개
        </p>
      </div>

      <div className="mfd-report-list">
        {MISSION_IDS.map((missionId, index) => {
          const mission = getMission(missionId);
          const response = state.responses[missionId];
          const firstAttempt = response.attempts[0] ?? null;
          const outcome = response.outcome;
          const detailOpen = detailsOpenId === missionId;
          const firstCompare =
            response.compareAnswer === "same"
              ? "같은 구간이에요"
              : response.compareAnswer === "different"
                ? "다른 구간이에요"
                : "기록 없음";
          return (
            <article key={missionId} className={`mfd-report-card${outcome?.status === "hold" ? " is-hold" : ""}`}>
              <div className="mfd-report-card-head">
                <h2 className="mfd-report-title">
                  {index + 1}. {mission.title}
                </h2>
                <span className="mfd-outcome-badge">
                  {outcome?.status === "confirmed" ? "확정" : outcome?.status === "hold" ? "보류" : "미기록"}
                </span>
              </div>
              <dl className="mfd-report-facts">
                <div className="mfd-report-fact">
                  <dt>최초 판단</dt>
                  <dd>
                    {firstCompare}
                    {firstAttempt?.formId ? ` · ${FORM_LABELS[firstAttempt.formId]}` : ""}
                  </dd>
                </div>
                <div className="mfd-report-fact">
                  <dt>수정 결과</dt>
                  <dd>{outcomeSentence(outcome?.status, response.attempts.length)}</dd>
                </div>
              </dl>
              <button
                type="button"
                className="mfd-button mfd-button-ghost mfd-print-hide"
                aria-expanded={detailOpen}
                aria-label={`미션 ${index + 1} ${mission.title} 다시 보기`}
                onClick={() => setDetailsOpenId(detailOpen ? null : missionId)}
              >
                다시 보기
              </button>
              {detailOpen && (
                <div className="mfd-report-detail">
                  <p className="mfd-report-detail-title">내가 만든 배열</p>
                  <TileRow sections={response.tileOrder} />
                  <p className="mfd-report-detail-title">사용한 근거</p>
                  {response.evidenceIds.length === 0 ? (
                    <p>근거를 기록하지 않았어요.</p>
                  ) : (
                    <ul className="mfd-report-evidence">
                      {response.evidenceIds.map((evidenceId) => (
                        <li key={evidenceId}>{getEvidenceLabel(evidenceId)}</li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </article>
          );
        })}
      </div>

      <div className="mfd-report-next mfd-print-hide">
        <h2>이 기록으로 할 일</h2>
        <p>기록을 남기고 싶다면 인쇄하거나, 다른 음악으로 처음부터 다시 살펴볼 수 있어요.</p>
      </div>
      <div className="mfd-report-actions mfd-print-hide">
        <button
          type="button"
          className="mfd-button mfd-button-primary"
          onClick={() => window.print()}
        >
          인쇄하기
        </button>
        <button
          type="button"
          className="mfd-button mfd-button-ghost"
          onClick={() => setRestartAsked(true)}
        >
          처음부터 다시 하기
        </button>
      </div>

      {restartAsked && (
        <ModalDialog title="처음부터 다시 할까요?" onClose={() => setRestartAsked(false)}>
          <p>지금까지의 탐정 기록이 모두 사라져요.</p>
          <div className="mfd-dialog-actions">
            <button
              type="button"
              className="mfd-button mfd-button-primary"
              onClick={() => {
                dispatch({ type: "RESTART" });
                setRestartAsked(false);
              }}
            >
              네, 처음부터 할게요
            </button>
            <button
              type="button"
              className="mfd-button mfd-button-ghost"
              onClick={() => setRestartAsked(false)}
            >
              아니요, 계속할게요
            </button>
          </div>
        </ModalDialog>
      )}
    </section>
  );
}
