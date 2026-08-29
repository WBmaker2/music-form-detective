import { useEffect, useReducer, useRef, useState } from "react";
import { EntranceScreen } from "../features/music-form/EntranceScreen";
import { MISSIONS, MISSION_IDS, getMission } from "../content/missions";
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
  const firstRender = useRef(true);

  const audioManifest = manifest ?? AUDIO_MANIFEST;
  const unlocked =
    validateAudioManifest(audioManifest).ok &&
    validateMissions(MISSIONS).length === 0 &&
    validateMissionManifestLinks(MISSIONS, audioManifest).length === 0;

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    headingRef.current?.focus();
    headingRef.current?.scrollIntoView();
  }, [state.step, state.missionIndex]);

  const mission = getMission(MISSION_IDS[state.missionIndex]);
  const missionNumber = state.missionIndex + 1;

  return (
    <div className="mfd-app">
      <header className="mfd-header">
        <p className="mfd-app-name">악곡 구조 탐정실</p>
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

      <main className="mfd-main">
        <ErrorBoundary>
          {!unlocked ? (
            <section className="mfd-locked" role="alert">
              <h1 ref={headingRef} tabIndex={-1}>
                활동이 잠겼어요
              </h1>
              <p>
                소리 파일과 학습 자료를 확인하지 못했어요. 활동이 잠겼어요. 파일을 다시 확인한 뒤 선생님께
                말씀해 주세요.
              </p>
            </section>
          ) : state.step === "INTRO" ? (
            <EntranceScreen headingRef={headingRef} missions={MISSIONS} onStart={() => dispatch({ type: "START" })} />
          ) : state.step === "REPORT" ? (
            <section aria-labelledby="mfd-report-heading">
              <h1 id="mfd-report-heading" ref={headingRef} tabIndex={-1}>
                탐정 기록 보고서
              </h1>
              <p>결과 기록 화면은 곧 이어집니다.</p>
            </section>
          ) : (
            <section aria-labelledby="mfd-mission-heading" className="mfd-workbench">
              <h1 id="mfd-mission-heading" ref={headingRef} tabIndex={-1}>
                미션 {missionNumber} · {mission.title}
              </h1>
              <p>{mission.prompt}</p>
              <p className="mfd-step-hint">단계: {state.step}</p>
            </section>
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
