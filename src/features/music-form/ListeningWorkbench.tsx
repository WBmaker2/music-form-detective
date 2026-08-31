import { useEffect, useMemo, useRef, type Ref } from "react";
import { AUDIO_MANIFEST, CLIP_URLS } from "../../audio/clipAssets";
import { useClipPlayer, type QueueItem } from "../../audio/useClipPlayer";
import { MISSION_IDS, getMission } from "../../content/missions";
import type { AudioManifest } from "../../domain/types";
import type { SessionAction, SessionState } from "../../app/sessionReducer";
import { ProgressSteps } from "../../components/ProgressSteps";
import {
  ComparePanel,
  EvidencePanel,
  ListenPanel,
  OrderPanel,
  PlayAllPanel,
} from "./StepPanels";

interface ListeningWorkbenchProps {
  readonly state: SessionState;
  readonly dispatch: (action: SessionAction) => void;
  readonly headingRef: Ref<HTMLHeadingElement>;
  readonly manifest?: AudioManifest;
}

export function ListeningWorkbench({
  state,
  dispatch,
  headingRef,
  manifest = AUDIO_MANIFEST,
}: ListeningWorkbenchProps) {
  const mission = getMission(MISSION_IDS[state.missionIndex]);
  const response = state.responses[mission.id];
  const player = useClipPlayer();
  const stopPlayback = player.stop;
  const feedbackHeadingRef = useRef<HTMLHeadingElement>(null);
  const previousAttemptCount = useRef(response.attempts.length);

  // 미션이 바뀌면 이전 미션의 재생을 멈춘다.
  useEffect(() => {
    stopPlayback();
  }, [mission.id, stopPlayback]);

  const clipIdBySection = useMemo(() => {
    const map = new Map<string, string>();
    const metaById = new Map(manifest.clips.map((clip) => [clip.id, clip]));
    for (const clipId of mission.clipIds) {
      const meta = metaById.get(clipId);
      if (meta && !map.has(meta.sectionIdentity)) map.set(meta.sectionIdentity, clipId);
    }
    return map;
  }, [manifest, mission]);

  const onPlayClip = (clipId: string, key: string) => {
    const url = CLIP_URLS[clipId];
    if (url) player.play(key, url);
  };

  const onPlaySections = (sections: readonly string[], keyPrefix: string) => {
    const items: QueueItem[] = [];
    sections.forEach((section, index) => {
      const clipId = clipIdBySection.get(section);
      const url = clipId ? CLIP_URLS[clipId] : undefined;
      if (url) items.push({ key: `${keyPrefix}-${index}`, url });
    });
    if (items.length > 0) player.playQueue(items);
  };

  const arrangement: readonly string[] = response.selectedSequenceId
    ? (mission.sequenceOptions.find((option) => option.id === response.selectedSequenceId)?.sectionIds ??
      response.tileOrder)
    : response.tileOrder;

  const locked = player.failedKey !== null;
  const lastAttempt = response.attempts[response.attempts.length - 1] ?? null;

  useEffect(() => {
    const attemptCount = response.attempts.length;
    const newFailedAttempt = attemptCount > previousAttemptCount.current && lastAttempt?.accepted === false;
    previousAttemptCount.current = attemptCount;
    if (!newFailedAttempt) return;
    feedbackHeadingRef.current?.focus();
    feedbackHeadingRef.current?.scrollIntoView({ block: "start" });
  }, [lastAttempt, response.attempts.length]);

  return (
    <section className="mfd-workbench" aria-labelledby="mfd-mission-heading">
      <h1 id="mfd-mission-heading" ref={headingRef} tabIndex={-1}>
        미션 {state.missionIndex + 1} · {mission.title}
      </h1>
      <ProgressSteps missionIndex={state.missionIndex} step={state.step} />
      <p className="mfd-mission-prompt">{mission.prompt}</p>

      {locked ? (
        <div className="mfd-locked" role="alert">
          <h2>소리를 불러오지 못했어요. 활동이 잠겼어요.</h2>
          <p>
            컴퓨터 소리 설정과 파일을 확인한 뒤 선생님께 말씀해 주세요. 이 상태에서는 새 기록을 남길 수
            없어요.
          </p>
        </div>
      ) : (
        <>
          {(state.step === "LISTEN_A" || state.step === "LISTEN_B") && (
            <ListenPanel
              step={state.step}
              mission={mission}
              response={response}
              dispatch={dispatch}
              player={player}
              onPlayClip={onPlayClip}
            />
          )}
          {state.step === "COMPARE" && <ComparePanel response={response} dispatch={dispatch} />}
          {state.step === "ORDER" && (
            <OrderPanel
              mission={mission}
              response={response}
              dispatch={dispatch}
              player={player}
              onPlaySections={onPlaySections}
            />
          )}
          {state.step === "PLAY_ALL" && (
            <PlayAllPanel
              arrangement={arrangement}
              dispatch={dispatch}
              player={player}
              onPlaySections={onPlaySections}
            />
          )}
          {state.step === "EVIDENCE" && (
            <EvidencePanel
              mission={mission}
              response={response}
              dispatch={dispatch}
              arrangement={arrangement}
              lastAttempt={lastAttempt}
              headingRef={feedbackHeadingRef}
            />
          )}
        </>
      )}
    </section>
  );
}
