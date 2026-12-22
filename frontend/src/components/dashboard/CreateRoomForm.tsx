import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router";
import { Plus, Video } from "lucide-react";
import type { HangoutRoom } from "../../types/room.type";
import { generateRoomCode } from "../../utils/roomHelpers";

type CreateRoomFormProps = {
  onCreateRoom: (newRoom: HangoutRoom) => void;
};

const CreateRoomForm = ({ onCreateRoom }: CreateRoomFormProps) => {
  const [title, setTitle] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setError("Please give your room a name.");
      return;
    }

    const roomCode = generateRoomCode();

    const newRoom: HangoutRoom = {
      roomId: crypto.randomUUID(),
      roomCode,
      title: trimmedTitle,
      hostId: "host-1",
      status: "CREATED",
      createdAt: new Date(),
      participants: [
        {
          id: "host-1",
          displayName: "You",
          role: "HOST",
          status: "ADMITTED",
          isMuted: false,
          isCameraOff: false,
          isScreenShared: false,
        },
      ],
    };

    onCreateRoom(newRoom);
    setTitle("");
    setError("");
    navigate(`/room/${roomCode}/lobby`, { state: { isHost: true } });
  };

  return (
    <form onSubmit={handleSubmit} className="mt-6 max-w-md">
      <label
        htmlFor="roomTitle"
        className="mb-2 block text-xs font-medium text-[var(--cozy-text-muted)]"
      >
        Room name
      </label>

      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          id="roomTitle"
          type="text"
          placeholder="e.g. Friday Movie Night"
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            if (error) setError("");
          }}
          className="flex-1 rounded-full border border-[var(--cozy-border)] bg-[var(--cozy-bg)] px-5 py-3 text-sm text-[var(--cozy-text)] placeholder:text-[var(--cozy-text-muted)]/70 focus:border-[var(--cozy-accent)] focus:outline-none focus:ring-2 focus:ring-[var(--cozy-accent)]/30"
        />

        <button
          type="submit"
          className="cozy-shadow inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[var(--cozy-accent)] px-6 py-3 text-sm font-semibold text-[#FFFDF9] transition-colors hover:bg-[var(--cozy-accent-hover)]"
        >
          <Video className="h-4 w-4" />
          Create a room
          <Plus className="h-4 w-4" />
        </button>
      </div>

      {error && (
        <p className="mt-2 text-xs text-[var(--cozy-coral)]">{error}</p>
      )}
    </form>
  );
};

export default CreateRoomForm;
