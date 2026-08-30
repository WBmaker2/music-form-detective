import { useEffect, useReducer, useRef, useState } from "react";
import { EntranceScreen } from "../features/music-form/EntranceScreen";
import { ListeningWorkbench } from "../features/music-form/ListeningWorkbench";
import { LearningReport } from "../features/report/LearningReport";
import { MISSIONS } from "../content/missions";
import { validateMissionManifestLinks, validateMissions } from "../content/validateContent";
import { validateAudioManifest } from "../domain/formEvaluator";
import type { AudioManifest } from "../domain/types";
import { AUDIO_MANIFEST } from "../audio/clipAssets";
import { createInitialSessionState, sessionReducer } from "./sessionReducer";
import { ErrorBoundary } from "./ErrorBoundary";
import { AccessibilityToolbar } from "../accessibility/AccessibilityToolbar";
import { ModalDialog } from "../components/ModalDialog";
import { UpdateHistoryButton } from "../components/UpdateHistoryButton";

interface AppProps {
  readonly manifest?: AudioManifest;
}

export function App({ manifest }: AppProps) {
  const [state, dispatch] = useReducer(sessionReducer, undefined, createInitialSessionState);
  const [restartAsked, setRestartAsked] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const previousLocation = useRef(`${state.step}:${state.missionIndex}`);

  const audioManifest = manifest ?? AUDIO_MANIFEST;
  const unlocked =
    validateAudioManifest(audioManifest).ok &&
    validateMissions(MISSIONS).length === 0 &&
    validateMissionManifestLinks(MISSIONS, audioManifest).length === 0;

  useEffect(() => {
    const location = `${state.step}:${state.missionIndex}`;
    if (previousLocation.current === location) return;
    previousLocation.current = location;
    headingRef.current?.focus();
    headingRef.current?.scrollIntoView();
  }, [state.step, state.missionIndex]);

  return (
    <div className="mfd-app">
      <a className="mfd-skip-link" href="#main-content">
        본문으로 건너뛰기
      </a>
      <header className="mfd-header">
        <div className="mfd-header-brand">
          <p className="mfd-app-name">악곡 구조 탐정실</p>
          <span className="mfd-header-tagline">듣고 · 비교하고 · 기록하기</span>
        </div>
        <div className="mfd-header-tools">
          <AccessibilityToolbar />
          {state.step !== "INTRO" && unlocked && (
            <button
              type="button"
              className="mfd-button mfd-button-ghost"
              onClick={() => setRestartAsked(true)}
            >
              처음부터
            </button>
          )}
          <UpdateHistoryButton />
        </div>
      </header>

      <main id="main-content" className="mfd-main" tabIndex={-1}>
        <ErrorBoundary>
          {!unlocked ? (
            <section className="mfd-locked" role="alert">
              <h1 ref={headingRef} tabIndex={-1}>
                활동이 잠겼어요
              </h1>
              <p>
                소리 파일과 학습 자료를 확인하지 못했어요. 파일을 다시 확인한 뒤 선생님께 말씀해 주세요.
              </p>
            </section>
          ) : state.step === "INTRO" ? (
            <EntranceScreen headingRef={headingRef} missions={MISSIONS} onStart={() => dispatch({ type: "START" })} />
          ) : state.step === "REPORT" ? (
            <LearningReport state={state} dispatch={dispatch} headingRef={headingRef} />
          ) : (
            <ListeningWorkbench
              state={state}
              dispatch={dispatch}
              headingRef={headingRef}
              manifest={audioManifest}
            />
          )}
        </ErrorBoundary>
      </main>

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
    </div>
  );
}
