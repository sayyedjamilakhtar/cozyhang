import { useState } from "react";
import { useNavigate } from "react-router";
import type { SubmitEvent } from "react";
import { XIcon } from "lucide-react";

const JoinPopup = ({
  setShowJoinPopup,
}: {
  setShowJoinPopup: (show: boolean) => void;
}) => {
  const [roomCode, setRoomCode] = useState("");
  const navigate = useNavigate();

  const handleSubmit = (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    console.log("Form submitted", roomCode || "No room code provided");
    navigate(`/room/${roomCode}/lobby`);
  };

  return (
    <>
      <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex justify-center items-center">
        <div className="relative rounded-lg bg-[var(--cozy-bg)] p-8 max-w-md w-full">
          <button
            onClick={() => setShowJoinPopup(false)}
            className="absolute right-8"
          >
            <XIcon className="w-6 h-6" />
          </button>
          <h2 className="font-bold mb-4">Join a Room</h2>
          <p>
            Paste a CozyHang invitation link or type the room code your friend
            sent you.
          </p>
          <form onSubmit={handleSubmit} className="mt-4">
            <label
              htmlFor="roomCode"
              className="block text-sm font-medium text-white mb-2"
            >
              Invitation link or room code
            </label>
            <input
              type="text"
              placeholder="Room Code"
              className="w-full p-2 rounded-md border border-gray-300 mb-4"
              value={roomCode}
              onChange={(e) => setRoomCode(e.target.value)}
            />
            <button
              type="submit"
              className="w-full rounded-full bg-[var(--cozy-accent)] text-[#FFFDF9] px-5 py-2.5 text-sm font-semibold hover:bg-[var(--cozy-accent-hover)] transition-colors whitespace-nowrap shrink-0 cozy-shadow"
            >
              Join
            </button>
          </form>
        </div>
      </div>
    </>
  );
};

export default JoinPopup;
