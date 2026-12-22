import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router";
import { ArrowRight, Link2 } from "lucide-react";

// Turns either a raw code ("A7K2M") or a full invite URL into just the room code
const extractRoomCode = (input: string) => {
  const cleaned = input.trim();

  const match = cleaned.match(/\/room\/([^/?#]+)/i);
  if (match) return match[1];

  return cleaned;
};

const JoinRoomForm = () => {
  const [roomInput, setRoomInput] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const roomCode = extractRoomCode(roomInput);
    if (!roomCode) {
      setError("Enter a room code or paste an invite link.");
      return;
    }

    navigate(`/room/${roomCode}/lobby`);
  };

  return (
    <div className="rounded-3xl border border-[var(--cozy-border)] bg-[var(--cozy-surface)] p-5 sm:p-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        {/* Left label */}
        <div className="flex items-center gap-4">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-[var(--cozy-accent)]/25 bg-[var(--cozy-accent)]/10 text-[var(--cozy-accent-text)]">
            <Link2 className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm font-semibold text-[var(--cozy-text)]">
              Got an invite?
            </p>
            <p className="text-xs text-[var(--cozy-text-muted)]">
              Your people are one click away.
            </p>
          </div>
        </div>

        {/* Right form */}
        <form
          onSubmit={handleSubmit}
          className="flex w-full flex-col gap-3 sm:flex-row lg:max-w-lg"
        >
          <input
            type="text"
            aria-label="Room code or invite link"
            placeholder="Enter a room code or paste invite link"
            value={roomInput}
            onChange={(e) => {
              setRoomInput(e.target.value);
              if (error) setError("");
            }}
            className="flex-1 rounded-full border border-[var(--cozy-border)] bg-[var(--cozy-bg)] px-5 py-2.5 text-sm text-[var(--cozy-text)] placeholder:text-[var(--cozy-text-muted)]/70 focus:border-[var(--cozy-accent)] focus:outline-none focus:ring-2 focus:ring-[var(--cozy-accent)]/30"
          />

          <button
            type="submit"
            className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[var(--cozy-ink-btn)] px-5 py-2.5 text-sm font-semibold text-[var(--cozy-ink-btn-text)] transition-colors hover:bg-[var(--cozy-ink-btn-hover)]"
          >
            Join meeting
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>
      </div>

      {error && (
        <p className="mt-3 text-xs text-[var(--cozy-coral)] lg:text-right">
          {error}
        </p>
      )}
    </div>
  );
};

export default JoinRoomForm;
