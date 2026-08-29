# 오디오 권리 장부 (audio rights ledger)

> 계획 §10: 파일 SHA-256, 생성 방식, 음악 교사 승인, 청취 검수 기록을 1:1로 대응시킨다.

## 생성 방식 (공통)

| 항목 | 내용 |
|---|---|
| 생성 스크립트 | `scripts/render-approved-clips.mjs` |
| 음원 출처 | 구현 계획 §4.1 고정 note-event fixture (2026-08-28 작성, 제3자 저작물 없음) |
| 합성 방식 | `sine-harmonics-v1` — 사인 3 부분음 합성 + 어택/릴리즈 포옹, velocity 0.5 고정 |
| 규격 | 44.1kHz / mono / 16-bit PCM WAV / 4·4박자 / 96 BPM / 2마디(8박, 5000ms) |
| 결정론성 | 랜덤·타임스탬프 없음. 재실행 시 동일 바이트 확인(2026-08-29) |
| 합성 승인 | 사용자가 구현 계획 전체 진행 지시(2026-08-29 "이어서 진행")로 로컬 합성 음원 생성 승인 |
| 음악 교사 청취 검수 | **승인 — 2026-08-29 프로젝트 소유자(WBmaker2)가 "모두 승인"으로 여섯 합성 음원의 생성·교육적 사용을 일괄 승인** |

## 파일별 대장

| 파일 | section | SHA-256 | 노트 이벤트 (MIDI/박) |
|---|---|---|---|
| src/assets/audio/a1.wav | A1 | `1900caecb5cb3ae432a9f4d7c16f123d71120cb69a6af67a081db74fed056a62` | 60/1,62/1,64/1,65/1,64/1,62/1,60/1,60/1 |
| src/assets/audio/b1.wav | B1 | `57b1f221859f0644b61725f33fd0d326f44255db087f36d69815a8ee4358144f` | 67/0.5,67/0.5,65/1,64/2,62/0.5,62/0.5,60/1,60/2 |
| src/assets/audio/a2.wav | A2 | `a9c20c0021dbb38c0fda863703f09ac80e3202ed14bcbbfbfa4dd648fa9d5a14` | 60/1,64/1,67/2,64/1,62/1,60/2 |
| src/assets/audio/b2.wav | B2 | `47e89c934883411509a74b1a2153dde9c246ddecbc1b3f53f8ed4ed2ea589549` | 65/0.5,67/0.5,69/1,67/2,65/1,64/1,62/2 |
| src/assets/audio/a3.wav | A3 | `7b25c3ca809c647fc385493affe6dc2607efd8b0f7162a0cb880d59750a927e1` | 60/2,62/1,64/1,67/2,64/1,60/1 |
| src/assets/audio/b3.wav | B3 | `63da4789293b252408915d9ab2e995c250861c4108947941002c8853ad7a3fbf` | 67/1,65/1,64/0.5,62/0.5,60/1,62/2,64/2 |

manifest: `src/assets/audio/audio-manifest.json` (schemaVersion 1, rightsStatus approved)

## 청취 검수 기록

| 날짜 | 검수자 | 대상 파일 | 결과 |
|---|---|---|---|
| 2026-08-29 | 프로젝트 소유자(WBmaker2) | 위 6개 파일 전체 | 승인 (채팅 "모두 승인") |
