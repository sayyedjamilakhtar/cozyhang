import { useState } from "react";
import { Link } from "react-router";
import { Check, Copy, ShieldCheck, Sparkles } from "lucide-react";
import CreateRoomForm from "../components/dashboard/CreateRoomForm";
import JoinRoomForm from "../components/dashboard/JoinRoomForm";
import { assets } from "../lib/assets";
import type { HangoutRoom } from "../types/room.type";
import { getRoomStatusLabel } from "../utils/roomHelpers";

// Initial mock rooms (will come from backend API later)
const initialMockRooms: HangoutRoom[] = [
  {
    roomId: "room-1",
    roomCode: "S7K2P",
    title: "Sunday Studio Cinema",
    hostId: "host-1",
    status: "CREATED",
    createdAt: new Date("2026-12-22T14:00:00"),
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
  },
  {
    roomId: "room-2",
    roomCode: "F9M4X",
    title: "Friday Tea & Catch-Up",
    hostId: "host-1",
    status: "ACTIVE",
    createdAt: new Date("2026-12-23T15:53:00"),
    participants: [
      {
        id: "host-1",
        displayName: "You",
        role: "HOST",
        status: "CONNECTED",
        isMuted: false,
        isCameraOff: false,
        isScreenShared: false,
      },
      {
        id: "guest-1",
        displayName: "Sam",
        role: "GUEST",
        status: "CONNECTED",
        isMuted: false,
        isCameraOff: false,
        isScreenShared: false,
      },
    ],
  },
];

const DashboardPage = () => {
  const [rooms, setRooms] = useState<HangoutRoom[]>(initialMockRooms);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  // Add newly created room to the top of the list
  const handleCreateRoom = (newRoom: HangoutRoom) => {
    setRooms((prevRooms) => [newRoom, ...prevRooms]);
  };

  // Copy full invite link to clipboard
  const handleCopyInvite = async (roomCode: string) => {
    const inviteUrl = `${window.location.origin}/room/${roomCode}/lobby`;
    await navigator.clipboard.writeText(inviteUrl);
    setCopiedCode(roomCode);

    setTimeout(() => {
      setCopiedCode(null);
    }, 2000);
  };

  const todayLabel = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "short",
    day: "numeric",
  });

  return (
    <div className="min-h-screen bg-[var(--cozy-bg)] text-[var(--cozy-text)]">
      {/* Top bar */}
      <header className="sticky top-0 z-40 border-b border-[var(--cozy-border)]/70 bg-[var(--cozy-bg)]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-6 py-4">
          <div className="flex items-center gap-4">
            <Link to="/" className="shrink-0">
              <img
                src={assets.logo}
                alt="CozyHang"
                className="h-7 w-auto object-contain"
              />
            </Link>
            <span className="hidden text-sm text-[var(--cozy-text-muted)] sm:inline">
              Your space /{" "}
              <span className="font-medium text-[var(--cozy-text)]">
                Overview
              </span>
            </span>
          </div>

          <Link
            to="/"
            className="rounded-full border border-[var(--cozy-border)] px-4 py-2 text-xs font-medium text-[var(--cozy-text-muted)] transition-colors hover:bg-[var(--cozy-surface-hover)] hover:text-[var(--cozy-text)]"
          >
            Back to home
          </Link>
        </div>
      </header>

      {/* Main dashboard content */}
      <main className="mx-auto max-w-5xl space-y-8 px-6 py-10">
        {/* Greeting */}
        <section className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <p className="mb-2 inline-flex items-center gap-1.5 text-xs font-medium text-[var(--cozy-amber-deep)]">
              <Sparkles className="h-3.5 w-3.5" />
              Your space to connect
            </p>
            <h1 className="font-display text-3xl font-semibold text-[var(--cozy-text)] sm:text-4xl">
              Welcome to your living room
            </h1>
            <p className="mt-1 text-sm text-[var(--cozy-text-muted)]">
              Create a new hangout or jump into an existing room.
            </p>
          </div>
          <p className="text-xs text-[var(--cozy-text-muted)]">{todayLabel}</p>
        </section>

        {/* Create room hero card */}
        <section className="cozy-shadow rounded-3xl border border-[var(--cozy-border)] bg-[var(--cozy-surface)] p-7 sm:p-10">
          <p className="text-xs font-semibold text-[var(--cozy-accent-text)]">
            Less distance. More connection.
          </p>
          <h2 className="font-display mt-2 text-3xl font-semibold leading-tight text-[var(--cozy-text)] sm:text-4xl">
            A little closer, wherever you are.
          </h2>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-[var(--cozy-text-muted)]">
            Bring your people together. Watch, share, and make things happen —
            all in one cozy space.
          </p>

          <CreateRoomForm onCreateRoom={handleCreateRoom} />

          <p className="mt-4 inline-flex items-center gap-1.5 text-xs text-[var(--cozy-text-muted)]">
            <ShieldCheck className="h-3.5 w-3.5" />
            Private by default. Built for your conversations.
          </p>
        </section>

        {/* Inline join room bar */}
        <section>
          <JoinRoomForm />
        </section>

        {/* Rooms list */}
        <section>
          <div className="mb-5">
            <h2 className="font-display text-2xl font-semibold text-[var(--cozy-text)]">
              Your rooms
            </h2>
            <p className="mt-1 text-xs text-[var(--cozy-text-muted)]">
              A little planning goes a long way.
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            {rooms.map((room) => (
              <div
                key={room.roomId}
                className="flex flex-col justify-between rounded-3xl border border-[var(--cozy-border)] bg-[var(--cozy-surface)] p-6"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="font-display text-xl font-semibold text-[var(--cozy-text)]">
                      {room.title}
                    </h3>
                    <span className="shrink-0 rounded-full border border-[var(--cozy-border)] bg-[var(--cozy-surface-2)] px-3 py-1 text-xs font-medium text-[var(--cozy-text-muted)]">
                      {getRoomStatusLabel(room.status)}
                    </span>
                  </div>

                  <p className="mt-2 text-xs text-[var(--cozy-text-muted)]">
                    Room code:{" "}
                    <span className="tabular-nums font-semibold tracking-wider text-[var(--cozy-text)]">
                      {room.roomCode}
                    </span>
                  </p>
                  <p className="mt-1 text-xs text-[var(--cozy-text-muted)]">
                    {room.participants.length} participant
                    {room.participants.length === 1 ? "" : "s"}
                  </p>
                </div>

                {/* Card actions */}
                <div className="mt-6 flex items-center justify-between gap-3 border-t border-[var(--cozy-border)]/70 pt-4">
                  <button
                    type="button"
                    onClick={() => handleCopyInvite(room.roomCode)}
                    className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-[var(--cozy-text-muted)] transition-colors hover:text-[var(--cozy-text)]"
                  >
                    {copiedCode === room.roomCode ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-[var(--cozy-sage)]" />
                        Copied!
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        Copy invite
                      </>
                    )}
                  </button>

                  <Link
                    to={`/room/${room.roomCode}/lobby`}
                    className="rounded-full bg-[var(--cozy-ink-btn)] px-4 py-2 text-xs font-semibold text-[var(--cozy-ink-btn-text)] transition-colors hover:bg-[var(--cozy-ink-btn-hover)]"
                  >
                    Enter lobby
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
};

export default DashboardPage;
