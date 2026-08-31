import type { Ref } from "react";
import { type ClipPlayer, type QueueItem } from "../../audio/useClipPlayer";
import { EVIDENCE_CATALOG, FORM_LABELS } from "../../content/missions";
import type { FormMission, SessionStep } from "../../domain/types";
import type { MissionResponse, SessionAction } from "../../app/sessionReducer";
import { ArrowIcon, CheckIcon } from "../../components/Icons";
import { FeedbackPanel } from "./FeedbackPanel";

export const ORDINALS = ["첫 번째", "두 번째", "세 번째"] as const;

const COMPARE_OPTIONS = [
  { value: "same", label: "같은 구간이에요" },
  { value: "different", label: "다른 구간이에요" },
] as const;

export function letterOf(sectionId: string): string {
  return sectionId.charAt(0);
}

function PlayingStatus({ show, text }: { readonly show: boolean; readonly text: string }) {
  return (
    <p className={`mfd-playing-status${show ? " is-playing" : ""}`} aria-live="polite">
      {show ? text : ""}
    </p>
  );
}

export function TileRow({ sections }: { readonly sections: readonly string[] }) {
  return (
    <ol className="mfd-tile-row">
      {sections.map((section, index) => (
        <li
          key={`${section}-${index}`}
          className="mfd-tile"
          aria-label={`${index + 1}번째 칸, 구간 ${letterOf(section)}`}
        >
          <span className="mfd-tile-letter" aria-hidden="true">
            {letterOf(section)}
          </span>
          <span className="mfd-tile-name">구간 {letterOf(section)}</span>
        </li>
      ))}
    </ol>
  );
}

function PanelActions({
  onBack,
  backDisabled = false,
  nextLabel,
  nextDisabled = false,
  onNext,
  nextPulse = false,
}: {
  readonly onBack: () => void;
  readonly backDisabled?: boolean;
  readonly nextLabel: string;
  readonly nextDisabled?: boolean;
  readonly onNext: () => void;
  readonly nextPulse?: boolean;
}) {
  return (
    <div className="mfd-panel-actions">
      <button
        type="button"
        className="mfd-button mfd-button-ghost"
        onClick={onBack}
        disabled={backDisabled}
      >
        뒤로
      </button>
      <button
        type="button"
        className={`mfd-button mfd-button-primary${nextPulse ? " gi-pulse" : ""}`}
        onClick={onNext}
        disabled={nextDisabled}
      >
        {nextLabel}
      </button>
    </div>
  );
}

export function ListenPanel({
  step,
  mission,
  response,
  dispatch,
  player,
  onPlayClip,
}: {
  readonly step: SessionStep;
  readonly mission: FormMission;
  readonly response: MissionResponse;
  readonly dispatch: (action: SessionAction) => void;
  readonly player: ClipPlayer;
  readonly onPlayClip: (clipId: string, key: string) => void;
}) {
  const slots = mission.clipIds;
  const visibleSlots =
    step === "LISTEN_A" ? [0] : slots.map((_, index) => index).filter((index) => index >= 1);
  const canNext =
    step === "LISTEN_A"
      ? response.listenedSlots.includes(0)
      : slots.every((_, index) => index === 0 || response.listenedSlots.includes(index));
  return (
    <div className="mfd-panel mfd-step-enter">
      <p className="mfd-panel-question">
        {step === "LISTEN_A" ? "첫 번째 소리를 들어 보세요." : "나머지 소리도 들어 보세요."}
      </p>
      <ul className="mfd-slot-list">
        {visibleSlots.map((slotIndex) => {
          const listened = response.listenedSlots.includes(slotIndex);
          return (
            <li key={slotIndex} className="mfd-slot">
              <button
                type="button"
                className="mfd-button mfd-button-primary"
                aria-describedby={`slot-status-${slotIndex}`}
                onClick={() => {
                  onPlayClip(slots[slotIndex], `slot-${slotIndex}`);
                  dispatch({ type: "MARK_LISTENED", slot: slotIndex });
                }}
              >
                {ORDINALS[slotIndex]} 소리 듣기
                {listened && (
                  <span className="mfd-button-mark">
                    <CheckIcon />
                  </span>
                )}
              </button>
              <span id={`slot-status-${slotIndex}`} className="mfd-slot-status">
                {listened ? "들었어요" : "아직 안 들었어요"}
              </span>
            </li>
          );
        })}
      </ul>
      <PlayingStatus show={player.playingKey !== null} text="소리가 나는 중이에요…" />
      <PanelActions
        onBack={() => dispatch({ type: "GO_BACK" })}
        backDisabled={step === "LISTEN_A"}
        nextLabel={step === "LISTEN_A" ? "다음 소리 듣기" : "구간 비교하기"}
        nextDisabled={!canNext}
        onNext={() => dispatch({ type: "GO_NEXT" })}
        nextPulse={step === "LISTEN_B"}
      />
    </div>
  );
}

export function ComparePanel({
  response,
  dispatch,
}: {
  readonly response: MissionResponse;
  readonly dispatch: (action: SessionAction) => void;
}) {
  return (
    <div className="mfd-panel mfd-step-enter">
      <p className="mfd-panel-question">두 소리는 어떤 관계인가요?</p>
      <div className="mfd-choice-row">
        {COMPARE_OPTIONS.map((option) => {
          const selected = response.compareAnswer === option.value;
          return (
            <button
              key={option.value}
              type="button"
              className={`mfd-button mfd-choice${selected ? " is-selected" : ""}`}
              aria-pressed={selected}
              onClick={() => dispatch({ type: "SET_COMPARE", answer: option.value })}
            >
              <span aria-hidden="true" className="mfd-choice-check">
                {selected ? <CheckIcon /> : null}
              </span>
              {option.label}
              {selected && <span className="mfd-selected-tag">선택됨</span>}
            </button>
          );
        })}
      </div>
      <PanelActions
        onBack={() => dispatch({ type: "GO_BACK" })}
        nextLabel="배열하러 가기"
        nextDisabled={response.compareAnswer === null}
        onNext={() => dispatch({ type: "GO_NEXT" })}
      />
    </div>
  );
}

export function OrderPanel({
  mission,
  response,
  dispatch,
  player,
  onPlaySections,
}: {
  readonly mission: FormMission;
  readonly response: MissionResponse;
  readonly dispatch: (action: SessionAction) => void;
  readonly player: ClipPlayer;
  readonly onPlaySections: (sections: readonly string[], keyPrefix: string) => void;
}) {
  const isSelectMode = mission.sequenceOptions.length > 1;
  if (isSelectMode) {
    return (
      <div className="mfd-panel mfd-step-enter">
        <p className="mfd-panel-question">어떤 배열이 원래 곡일까요? 배열을 전체로 들어 보고 고르세요.</p>
        <fieldset className="mfd-option-fieldset">
          <legend className="mfd-sr-only">배열 고르기</legend>
          {mission.sequenceOptions.map((option, optionIndex) => {
            const checked = response.selectedSequenceId === option.id;
            const letters = option.sectionIds.map(letterOf).join(" → ");
            return (
              <div key={option.id} className={`mfd-option-card${checked ? " is-selected" : ""}`}>
                <input
                  type="radio"
                  id={`option-${option.id}`}
                  name="sequence-choice"
                  checked={checked}
                  onChange={() => dispatch({ type: "SELECT_SEQUENCE", sequenceId: option.id })}
                />
                <label htmlFor={`option-${option.id}`}>
                  배열 {optionIndex + 1}: {letters}
                </label>
                <button
                  type="button"
                  className="mfd-button mfd-button-ghost"
                  aria-label={`${ORDINALS[optionIndex]} 배열 전체 듣기`}
                  onClick={() => onPlaySections(option.sectionIds, `option-${option.id}`)}
                >
                  전체 듣기
                </button>
              </div>
            );
          })}
        </fieldset>
        <PlayingStatus
          show={(player.playingKey ?? "").startsWith("option-")}
          text="배열을 재생하는 중이에요…"
        />
        <PanelActions
          onBack={() => dispatch({ type: "GO_BACK" })}
          nextLabel="전체 듣기"
          nextDisabled={response.selectedSequenceId === null}
          onNext={() => dispatch({ type: "GO_NEXT" })}
        />
      </div>
    );
  }
  const confirmed = response.orderConfirmed;
  return (
    <div className="mfd-panel mfd-step-enter">
      <p className="mfd-panel-question">구간 칸을 움직여 순서를 정해 보세요.</p>
      <ol className="mfd-tile-row">
        {response.tileOrder.map((section, index) => (
          <li
            key={`${section}-${index}`}
            className={`mfd-tile${confirmed ? " is-confirmed" : ""}`}
            aria-label={`${index + 1}번째 칸, 구간 ${letterOf(section)}`}
          >
            <span className="mfd-tile-letter" aria-hidden="true">
              {letterOf(section)}
            </span>
            <span className="mfd-tile-name">구간 {letterOf(section)}</span>
            <div className="mfd-tile-moves">
              <button
                type="button"
                className="mfd-button mfd-button-ghost"
                aria-label={`${index + 1}번째 칸을 왼쪽으로 옮기기`}
                disabled={confirmed || index === 0}
                onClick={() => dispatch({ type: "MOVE_TILE", from: index, to: index - 1 })}
              >
                <ArrowIcon direction="left" />
              </button>
              <button
                type="button"
                className="mfd-button mfd-button-ghost"
                aria-label={`${index + 1}번째 칸을 오른쪽으로 옮기기`}
                disabled={confirmed || index === response.tileOrder.length - 1}
                onClick={() => dispatch({ type: "MOVE_TILE", from: index, to: index + 1 })}
              >
                <ArrowIcon direction="right" />
              </button>
            </div>
          </li>
        ))}
      </ol>
      <p className={`mfd-order-status${confirmed ? " is-confirmed" : ""}`} role="status">
        {confirmed ? (
          <>
            <CheckIcon /> 순서를 정했어요
          </>
        ) : (
          "정했으면 아래 버튼을 눌러요."
        )}
      </p>
      <div className="mfd-panel-actions">
        <button
          type="button"
          className="mfd-button mfd-button-ghost"
          onClick={() => dispatch({ type: "GO_BACK" })}
        >
          뒤로
        </button>
        <button
          type="button"
          className="mfd-button mfd-button-secondary"
          onClick={() => dispatch({ type: "CONFIRM_ORDER" })}
          disabled={confirmed}
        >
          이 순서로 정했어요
        </button>
        <button
          type="button"
          className="mfd-button mfd-button-primary"
          onClick={() => dispatch({ type: "GO_NEXT" })}
          disabled={!confirmed}
        >
          전체로 듣기
        </button>
      </div>
    </div>
  );
}

export function PlayAllPanel({
  arrangement,
  dispatch,
  player,
  onPlaySections,
}: {
  readonly arrangement: readonly string[];
  readonly dispatch: (action: SessionAction) => void;
  readonly player: ClipPlayer;
  readonly onPlaySections: (sections: readonly string[], keyPrefix: string) => void;
}) {
  return (
    <div className="mfd-panel mfd-step-enter">
      <p className="mfd-panel-question">정한 순서를 전체로 들어 보세요. 여러 번 들어도 괜찮아요.</p>
      <TileRow sections={arrangement} />
      <button
        type="button"
        className="mfd-button mfd-button-secondary"
        onClick={() => onPlaySections(arrangement, "play-all")}
      >
        배열한 전체 듣기
      </button>
      <PlayingStatus show={player.playingKey !== null} text="배열한 순서대로 소리가 나는 중이에요…" />
      <PanelActions
        onBack={() => dispatch({ type: "GO_BACK" })}
        nextLabel="근거 고르기"
        onNext={() => dispatch({ type: "GO_NEXT" })}
      />
    </div>
  );
}

export function EvidencePanel({
  mission,
  response,
  dispatch,
  arrangement,
  lastAttempt,
  headingRef,
}: {
  readonly mission: FormMission;
  readonly response: MissionResponse;
  readonly dispatch: (action: SessionAction) => void;
  readonly arrangement: readonly string[];
  readonly lastAttempt: MissionResponse["attempts"][number] | null;
  readonly headingRef: Ref<HTMLHeadingElement>;
}) {
  return (
    <div className="mfd-panel mfd-step-enter">
      <p className="mfd-panel-question">내가 만든 배열</p>
      <TileRow sections={arrangement} />
      <fieldset className="mfd-option-fieldset">
        <legend>이 배열의 형식 이름은 무엇인가요?</legend>
        <div className="mfd-choice-row">
          {mission.formChoices.map((formId) => {
            const selected = response.chosenFormId === formId;
            return (
              <button
                key={formId}
                type="button"
                className={`mfd-button mfd-choice${selected ? " is-selected" : ""}`}
                aria-pressed={selected}
                onClick={() => dispatch({ type: "CHOOSE_FORM", formId })}
              >
                <span aria-hidden="true" className="mfd-choice-check">
                  {selected ? <CheckIcon /> : null}
                </span>
                {FORM_LABELS[formId]}
                {selected && <span className="mfd-selected-tag">선택됨</span>}
              </button>
            );
          })}
        </div>
      </fieldset>
      <fieldset className="mfd-option-fieldset">
        <legend>근거를 골라 보세요. 하나 이상 고를 수 있어요.</legend>
        {EVIDENCE_CATALOG.filter((evidence) => mission.validEvidenceIds.includes(evidence.id)).map((evidence) => (
          <label key={evidence.id} className="mfd-evidence-item">
            <input
              type="checkbox"
              checked={response.evidenceIds.includes(evidence.id)}
              onChange={() => dispatch({ type: "TOGGLE_EVIDENCE", evidenceId: evidence.id })}
            />
            {evidence.label}
          </label>
        ))}
      </fieldset>
      <button
        type="button"
        className="mfd-button mfd-button-primary gi-pulse"
        onClick={() => dispatch({ type: "CONFIRM_EVIDENCE" })}
      >
        형식 확인
      </button>
      <FeedbackPanel
        mission={mission}
        lastAttempt={lastAttempt}
        headingRef={headingRef}
        revisionCount={response.revisionCount}
        onRevise={() => dispatch({ type: "START_REVISION" })}
      />
      <div className="mfd-panel-actions">
        <button
          type="button"
          className="mfd-button mfd-button-ghost"
          onClick={() => dispatch({ type: "GO_BACK" })}
        >
          뒤로
        </button>
      </div>
    </div>
  );
}

export type { QueueItem };
