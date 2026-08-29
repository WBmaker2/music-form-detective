import { ModalDialog } from "./ModalDialog";
import { UPDATE_HISTORY } from "../update/updateHistory";

export function UpdateHistoryDialog({ onClose }: { readonly onClose: () => void }) {
  return (
    <ModalDialog title="업데이트 내역" onClose={onClose}>
      <ul className="mfd-history-list">
        {UPDATE_HISTORY.map((entry) => (
          <li key={entry.date}>
            {entry.date} — {entry.note}
          </li>
        ))}
      </ul>
    </ModalDialog>
  );
}
