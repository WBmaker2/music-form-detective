import { useCallback, useEffect, useRef, useState } from "react";

export interface QueueItem {
  readonly key: string;
  readonly url: string;
}

export interface ClipPlayer {
  readonly playingKey: string | null;
  readonly failedKey: string | null;
  readonly play: (key: string, url: string) => void;
  readonly playQueue: (items: readonly QueueItem[]) => void;
  readonly stop: () => void;
}

/**
 * 사용자가 버튼을 눌렀을 때만 소리를 낸다(자동 재생 금지, 계획 §5).
 * 재생 실패 시 failedKey로 활동 잠금을 유도한다.
 */
export function useClipPlayer(): ClipPlayer {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playingKey, setPlayingKey] = useState<string | null>(null);
  const [failedKey, setFailedKey] = useState<string | null>(null);

  const stop = useCallback(() => {
    audioRef.current?.pause();
    audioRef.current = null;
    setPlayingKey(null);
  }, []);

  const playElement = useCallback((key: string, url: string, onEnded: () => void) => {
    const audio = new Audio(url);
    audioRef.current = audio;
    audio.addEventListener("ended", () => {
      if (audioRef.current === audio) {
        audioRef.current = null;
        onEnded();
      }
    }, { once: true });
    audio.addEventListener("error", () => {
      if (audioRef.current === audio) {
        setFailedKey(key);
        setPlayingKey(null);
      }
    }, { once: true });
    void audio
      .play()
      .then(() => {
        if (audioRef.current === audio) setPlayingKey(key);
      })
      .catch(() => {
        if (audioRef.current === audio) {
          setFailedKey(key);
          setPlayingKey(null);
        }
      });
  }, []);

  const play = useCallback(
    (key: string, url: string) => {
      stop();
      playElement(key, url, () => setPlayingKey(null));
    },
    [playElement, stop],
  );

  const playQueue = useCallback(
    (items: readonly QueueItem[]) => {
      stop();
      if (items.length === 0) return;
      let index = 0;
      const playNext = () => {
        const item = items[index];
        index += 1;
        if (!item) {
          setPlayingKey(null);
          return;
        }
        playElement(item.key, item.url, playNext);
      };
      playNext();
    },
    [playElement, stop],
  );

  useEffect(
    () => () => {
      audioRef.current?.pause();
    },
    [],
  );

  return { playingKey, failedKey, play, playQueue, stop };
}
