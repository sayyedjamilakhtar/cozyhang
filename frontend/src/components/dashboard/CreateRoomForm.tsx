import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router";
import { Plus, Video } from "lucide-react";
import type { HangoutRoom } from "../../types/room.type";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000";

type CreateRoomFormProps = {
  onCreateRoom: (newRoom: HangoutRoom) => void;
};

const CreateRoomForm = ({ onCreateRoom }: CreateRoomFormProps) => {
  const [title, setTitle] = useState("");
  const [error, setError] = useState("");
  const [isCreating, setIsCreating] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setError("Please give your room a name.");
      return;
    }

    try {
      setIsCreating(true);
      setError("");

      const res = await fetch(`${API_URL}/api/rooms`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ title: trimmedTitle }),
      });

      const result = await res.json();

      if (!res.ok) {
        setError(result?.message || "Could not create room.");
        return;
      }

      const savedRoom = result.data;

      const newRoom: HangoutRoom = {
        roomId: savedRoom._id,
        roomCode: savedRoom.roomCode,
        title: savedRoom.title,
        hostId: savedRoom.hostId,
        status: savedRoom.status,
        createdAt: new Date(savedRoom.createdAt),
        participants: savedRoom.participants || [],
      };

      onCreateRoom(newRoom);
      setTitle("");
      navigate(`/room/${savedRoom.roomCode}/lobby`, {
        state: { isHost: true },
      });
    } catch {
      setError("Could not connect to the server. Is the backend running?");
    } finally {
      setIsCreating(false);
    }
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
          disabled={isCreating}
          className="cozy-shadow inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[var(--cozy-accent)] px-6 py-3 text-sm font-semibold text-[#FFFDF9] transition-colors hover:bg-[var(--cozy-accent-hover)] disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Video className="h-4 w-4" />
          {isCreating ? "Creating..." : "Create a room"}
          {!isCreating && <Plus className="h-4 w-4" />}
        </button>
      </div>

      {error && (
        <p className="mt-2 text-xs text-[var(--cozy-coral)]">{error}</p>
      )}
    </form>
  );
};

export default CreateRoomForm;
