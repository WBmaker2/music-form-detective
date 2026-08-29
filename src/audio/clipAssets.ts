import { validateAudioManifest } from "../domain/formEvaluator";
import type { AudioManifest } from "../domain/types";
import manifestJson from "../assets/audio/audio-manifest.json";
import a1Url from "../assets/audio/a1.wav";
import b1Url from "../assets/audio/b1.wav";
import a2Url from "../assets/audio/a2.wav";
import b2Url from "../assets/audio/b2.wav";
import a3Url from "../assets/audio/a3.wav";
import b3Url from "../assets/audio/b3.wav";

export const AUDIO_MANIFEST = manifestJson as unknown as AudioManifest;

export const CLIP_URLS: Readonly<Record<string, string>> = {
  "clip-a1": a1Url,
  "clip-b1": b1Url,
  "clip-a2": a2Url,
  "clip-b2": b2Url,
  "clip-a3": a3Url,
  "clip-b3": b3Url,
};

export const MANIFEST_CHECK = validateAudioManifest(AUDIO_MANIFEST);
