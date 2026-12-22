import { useState, type SubmitEvent } from "react";
import { useNavigate } from "react-router";
import { X } from "lucide-react";

type JoinRoomModalProps = {
  onClose: () => void;
};

// Turns either a raw code ("A7K2M") or a full invite URL into just the room code
const extractRoomCode = (input: string) => {
  const cleaned = input.trim();

  // If the user pasted a link containing /room/..., grab the code part after it
  const match = cleaned.match(/\/room\/([^/?#]+)/i);
  if (match) return match[1];

  return cleaned;
};

const JoinRoomModal = ({ onClose }: JoinRoomModalProps) => {
  const [roomInput, setRoomInput] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleSubmit = (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();

    const roomCode = extractRoomCode(roomInput);

    // Don't navigate to a broken URL like /room//lobby
    if (!roomCode) {
      setError("Please enter a valid room code or invitation link.");
      return;
    }

    onClose();
    navigate(`/room/${roomCode}/lobby`);
  };

  return (
    // Backdrop: click outside the card to close
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
    >
      {/* Modal card: stop clicks inside from closing the modal */}
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="join-room-title"
        onClick={(e) => e.stopPropagation()}
        className="cozy-shadow-lg w-full max-w-md rounded-3xl border border-[var(--cozy-border)] bg-[var(--cozy-surface)] p-7 sm:p-8"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <h2
            id="join-room-title"
            className="font-display text-2xl font-semibold text-[var(--cozy-text)]"
          >
            Join a room
          </h2>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="cursor-pointer rounded-full p-1.5 text-[var(--cozy-text-muted)] transition-colors hover:bg-[var(--cozy-surface-hover)] hover:text-[var(--cozy-text)]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <p className="mt-3 text-sm leading-relaxed text-[var(--cozy-text-muted)]">
          Paste a CozyHang invitation link or type the room code your friend
          sent you.
        </p>

        {/* Form */}
        <form onSubmit={handleSubmit} className="mt-6">
          <label
            htmlFor="roomCode"
            className="mb-2 block text-sm font-medium text-[var(--cozy-text)]"
          >
            Invitation link or room code
          </label>

          <input
            id="roomCode"
            type="text"
            autoFocus
            placeholder="e.g. A7K2M or full invite URL"
            value={roomInput}
            onChange={(e) => {
              setRoomInput(e.target.value);
              if (error) setError("");
            }}
            className="w-full rounded-xl border border-[var(--cozy-border)] bg-[var(--cozy-bg)] px-4 py-3 text-sm text-[var(--cozy-text)] placeholder:text-[var(--cozy-text-muted)]/70 focus:border-[var(--cozy-accent)] focus:outline-none focus:ring-2 focus:ring-[var(--cozy-accent)]/30"
          />

          {error && (
            <p className="mt-2 text-xs text-[var(--cozy-coral)]">{error}</p>
          )}

          {/* Action buttons */}
          <div className="mt-7 flex items-center justify-end gap-4">
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer px-4 py-2.5 text-sm font-medium text-[var(--cozy-text-muted)] transition-colors hover:text-[var(--cozy-text)]"
            >
              Cancel
            </button>

            <button
              type="submit"
              className="cozy-shadow cursor-pointer rounded-full bg-[var(--cozy-accent)] px-6 py-2.5 text-sm font-semibold text-[#FFFDF9] transition-colors hover:bg-[var(--cozy-accent-hover)]"
            >
              Enter lobby
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default JoinRoomModal;
