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
      <h1 id="mfd-entrance-title" ref={headingRef} tabIndex={-1}>
        악곡 구조 탐정실
      </h1>
      <img
        src={deskImage}
        alt=""
        aria-hidden="true"
        className="mfd-desk-image"
        width="800"
        height="450"
      />
      <p className="mfd-lead">
        짧은 음악 조각을 들으며 두 소리가 <strong>같은지, 다른지, 다시 돌아오는지</strong> 찾아 보세요. 귀를 키우는
        음악 탐정 활동이에요.
      </p>
      <ul className="mfd-fact-list">
        <li>소리는 내가 버튼을 누를 때만 나와요. 저절로 재생되지 않아요.</li>
        <li>몇 번이든 다시 들을 수 있어요. 점수나 시간 재기는 없어요.</li>
        <li>저장하지 않아요! 새로고침하면 지금까지 기록이 사라져요.</li>
        <li>예상 시간은 15~25분이에요. 중간에 그만두어도 괜찮아요.</li>
      </ul>
      <button type="button" className="mfd-button mfd-button-primary mfd-start-button" onClick={onStart}>
        탐정 활동 시작하기
      </button>
      <h2 className="mfd-section-title">오늘의 탐정 미션 6개</h2>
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
  );
}
