#!/usr/bin/env node
// 계획 §4.1: 고정 note-event 배열을 44.1kHz mono 16-bit PCM WAV 여섯 개로
// 결정론적으로 렌더링하고 audio-manifest.json에 실제 SHA-256을 기록한다.
// - 랜덤, 타임스탬프, 외부 입력 없음 → 같은 입력이면 항상 같은 바이트.
// - 총 박 수가 8이 아니거나 빈 해시가 나오면 실패한다.
import { createHash } from "node:crypto";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const outDir = join(root, "src", "assets", "audio");

const SAMPLE_RATE = 44100;
const TEMPO_BPM = 96;
const SECONDS_PER_BEAT = 60 / TEMPO_BPM;
const TOTAL_BEATS = 8;
const DURATION_MS = Math.round(TOTAL_BEATS * SECONDS_PER_BEAT * 1000); // 5000
const TOTAL_SAMPLES = SAMPLE_RATE * (DURATION_MS / 1000); // 220500
const VELOCITY = 0.5;

// 계획 §4.1 표기: MIDI음높이/박길이
const SECTIONS = [
  {
    id: "A1",
    notes: [[60, 1], [62, 1], [64, 1], [65, 1], [64, 1], [62, 1], [60, 1], [60, 1]],
  },
  {
    id: "B1",
    notes: [[67, 0.5], [67, 0.5], [65, 1], [64, 2], [62, 0.5], [62, 0.5], [60, 1], [60, 2]],
  },
  {
    id: "A2",
    notes: [[60, 1], [64, 1], [67, 2], [64, 1], [62, 1], [60, 2]],
  },
  {
    id: "B2",
    notes: [[65, 0.5], [67, 0.5], [69, 1], [67, 2], [65, 1], [64, 1], [62, 2]],
  },
  {
    id: "A3",
    notes: [[60, 2], [62, 1], [64, 1], [67, 2], [64, 1], [60, 1]],
  },
  {
    id: "B3",
    notes: [[67, 1], [65, 1], [64, 0.5], [62, 0.5], [60, 1], [62, 2], [64, 2]],
  },
];

function midiToFrequency(midi) {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

// 같은 합성 음색·velocity: 사인 3 부분음 + 부드러운 어택/릴리즈 포옹.
function renderSectionSamples(notes) {
  const totalBeats = notes.reduce((sum, [, beats]) => sum + beats, 0);
  if (totalBeats !== TOTAL_BEATS) {
    throw new Error(`총 박 수 불일치: ${totalBeats} (기대 ${TOTAL_BEATS})`);
  }
  const samples = new Float64Array(TOTAL_SAMPLES);
  let beatCursor = 0;
  for (const [midi, beats] of notes) {
    const startSample = Math.round(beatCursor * SECONDS_PER_BEAT * SAMPLE_RATE);
    beatCursor += beats;
    const lengthSamples = Math.round(beats * SECONDS_PER_BEAT * SAMPLE_RATE);
    const frequency = midiToFrequency(midi);
    const attackSamples = Math.max(1, Math.round(0.012 * SAMPLE_RATE));
    const releaseSamples = Math.max(1, Math.round(0.08 * SAMPLE_RATE));
    for (let i = 0; i < lengthSamples; i++) {
      const index = startSample + i;
      if (index >= TOTAL_SAMPLES) break;
      const t = i / SAMPLE_RATE;
      const phase = 2 * Math.PI * frequency * t;
      let value = Math.sin(phase) + 0.35 * Math.sin(2 * phase) + 0.12 * Math.sin(3 * phase);
      const decay = Math.exp(-2.0 * (i / lengthSamples));
      let envelope = decay;
      if (i < attackSamples) envelope *= i / attackSamples;
      if (i > lengthSamples - releaseSamples) {
        envelope *= (lengthSamples - i) / releaseSamples;
      }
      samples[index] += VELOCITY * value * envelope;
    }
  }
  return samples;
}

function toWavBytes(samples) {
  let peak = 0;
  for (const value of samples) peak = Math.max(peak, Math.abs(value));
  const scale = peak > 0 ? 0.72 / peak : 1;
  const dataBytes = samples.length * 2;
  const buffer = Buffer.alloc(44 + dataBytes);
  buffer.write("RIFF", 0, "ascii");
  buffer.writeUInt32LE(36 + dataBytes, 4);
  buffer.write("WAVE", 8, "ascii");
  buffer.write("fmt ", 12, "ascii");
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20); // PCM
  buffer.writeUInt16LE(1, 22); // mono
  buffer.writeUInt32LE(SAMPLE_RATE, 24);
  buffer.writeUInt32LE(SAMPLE_RATE * 2, 28);
  buffer.writeUInt16LE(2, 32);
  buffer.writeUInt16LE(16, 34);
  buffer.write("data", 36, "ascii");
  buffer.writeUInt32LE(dataBytes, 40);
  for (let i = 0; i < samples.length; i++) {
    const clamped = Math.max(-1, Math.min(1, samples[i] * scale));
    buffer.writeInt16LE(Math.round(clamped * 32767), 44 + i * 2);
  }
  return buffer;
}

mkdirSync(outDir, { recursive: true });
const clips = [];
for (const section of SECTIONS) {
  const fileName = `${section.id.toLowerCase()}.wav`;
  const bytes = toWavBytes(renderSectionSamples(section.notes));
  const sha256 = createHash("sha256").update(bytes).digest("hex");
  if (!/^[0-9a-f]{64}$/.test(sha256)) {
    throw new Error(`${fileName}: 빈 SHA-256`);
  }
  writeFileSync(join(outDir, fileName), bytes);
  clips.push({
    id: `clip-${section.id.toLowerCase()}`,
    fileName,
    sectionIdentity: section.id,
    melodyPatternId: `mel-${section.id.toLowerCase()}`,
    rhythmPatternId: `rhy-${section.id.toLowerCase()}`,
    durationMs: DURATION_MS,
    beats: TOTAL_BEATS,
    sampleRate: SAMPLE_RATE,
    synthesis: "sine-harmonics-v1",
    rightsStatus: "approved",
    sha256,
  });
  console.log(`${fileName}: ${bytes.length} bytes, sha256=${sha256}`);
}

const manifest = {
  schemaVersion: 1,
  sourceNote: "구현 계획 §4.1 고정 note-event fixture(2026-08-28)로부터 결정론적 합성",
  tempoBpm: TEMPO_BPM,
  sampleRate: SAMPLE_RATE,
  channels: 1,
  bitsPerSample: 16,
  durationMs: DURATION_MS,
  clips,
};
writeFileSync(join(outDir, "audio-manifest.json"), `${JSON.stringify(manifest, null, 2)}\n`);
console.log(`audio-manifest.json: ${clips.length} clips`);
