import { getInitials, type ChatMessage } from "./room.types";

type ChatToastProps = {
  message: ChatMessage;
  onClick: () => void;
};

const ChatToast = ({ message, onClick }: ChatToastProps) => {
  return (
    <button
      type="button"
      onClick={onClick}
      className="cozy-shadow-lg fixed bottom-24 right-4 z-30 flex max-w-xs cursor-pointer items-center gap-3 rounded-2xl border border-[var(--cozy-border)] bg-[var(--cozy-surface)] px-4 py-3 text-left transition-colors hover:bg-[var(--cozy-surface-hover)] sm:right-6"
    >
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--cozy-accent)] text-sm font-semibold text-white">
        {getInitials(message.sender)}
      </div>
      <div className="min-w-0">
        <p className="truncate text-sm font-semibold text-[var(--cozy-text)]">
          {message.sender}
        </p>
        <p className="truncate text-xs text-[var(--cozy-text-muted)]">
          {message.text}
        </p>
      </div>
    </button>
  );
};

export default ChatToast;
