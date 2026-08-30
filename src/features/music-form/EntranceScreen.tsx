import type { FormMission } from "../../domain/types";
import deskImage from "../../assets/generated/music-detective-desk.svg";

interface EntranceScreenProps {
  readonly headingRef: React.Ref<HTMLHeadingElement>;
  readonly missions: readonly FormMission[];
  readonly onStart: () => void;
}

export function EntranceScreen({ headingRef, missions, onStart }: EntranceScreenProps) {
  return (
    <section className="mfd-entrance" aria-labelledby="mfd-entrance-title">
      <div className="mfd-entrance-hero">
        <div className="mfd-entrance-copy">
          <h1 id="mfd-entrance-title" ref={headingRef} tabIndex={-1}>
            악곡 구조 탐정실
          </h1>
          <p className="mfd-lead">
            짧은 음악 조각을 들으며 두 소리가 <strong>같은지, 다른지, 다시 돌아오는지</strong> 찾아 보세요. 귀를 키우는
            음악 탐정 활동이에요.
          </p>
          <p className="mfd-entrance-goal">
            <strong>오늘의 목표</strong> 소리를 듣고 내가 발견한 근거로 음악의 구조를 말해 보기
          </p>
          <button type="button" className="mfd-button mfd-button-primary mfd-start-button" onClick={onStart}>
            탐정 활동 시작하기
          </button>
        </div>
        <div className="mfd-entrance-visual" aria-hidden="true">
          <img
            src={deskImage}
            alt=""
            className="mfd-desk-image"
            width="800"
            height="450"
          />
          <span className="mfd-visual-note">관찰할 소리와 기록할 근거를 준비해요</span>
        </div>
      </div>

      <section className="mfd-entrance-notes" aria-labelledby="mfd-activity-notes-title">
        <div className="mfd-section-heading">
          <h2 id="mfd-activity-notes-title" className="mfd-section-title">
            활동 약속
          </h2>
          <p>편하게 듣고, 다시 듣고, 내 생각을 기록해요.</p>
        </div>
        <ul className="mfd-fact-list">
          <li>소리는 내가 버튼을 누를 때만 나와요. 저절로 재생되지 않아요.</li>
          <li>몇 번이든 다시 들을 수 있어요. 점수나 시간 재기는 없어요.</li>
          <li>저장하지 않아요! 새로고침하면 지금까지 기록이 사라져요.</li>
          <li>예상 시간은 15~25분이에요. 중간에 그만두어도 괜찮아요.</li>
        </ul>
      </section>

      <section className="mfd-mission-section" aria-labelledby="mfd-mission-list-title">
        <h2 id="mfd-mission-list-title" className="mfd-section-title">
          오늘의 탐정 미션 6개
        </h2>
        <ol className="mfd-mission-list">
          {missions.map((mission, index) => (
            <li key={mission.id} className="mfd-mission-item">
              <span className="mfd-mission-number" aria-hidden="true">
                {index + 1}
              </span>
              <strong className="mfd-mission-title">{mission.title}</strong>
              <span className="mfd-mission-hint">{mission.prompt}</span>
            </li>
          ))}
        </ol>
      </section>
    </section>
  );
}
