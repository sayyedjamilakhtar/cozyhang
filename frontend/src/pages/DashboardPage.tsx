import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router";
import { Check, Copy, LogOut, ShieldCheck, Sparkles, Trash2 } from "lucide-react";
import CreateRoomForm from "../components/dashboard/CreateRoomForm";
import JoinRoomForm from "../components/dashboard/JoinRoomForm";
import { assets } from "../lib/assets";
import type { HangoutRoom } from "../types/room.type";
import { getRoomStatusLabel } from "../utils/roomHelpers";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000";

type CurrentUser = {
  _id: string;
  name: string;
  email: string;
};

type ApiRoom = {
  _id: string;
  roomCode: string;
  title: string;
  hostId: string;
  status: HangoutRoom["status"];
  createdAt: string;
  participants: HangoutRoom["participants"];
};

const DashboardPage = () => {
  const navigate = useNavigate();

  const [user, setUser] = useState<CurrentUser | null>(null);
  const [rooms, setRooms] = useState<HangoutRoom[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [deletingCode, setDeletingCode] = useState<string | null>(null);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  // Fetch logged-in user and their created rooms from the backend
  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const [meRes, roomsRes] = await Promise.all([
          fetch(`${API_URL}/api/auth/me`, { credentials: "include" }),
          fetch(`${API_URL}/api/rooms`, { credentials: "include" }),
        ]);

        // If session is invalid/expired, redirect to login
        if (meRes.status === 401 || roomsRes.status === 401) {
          navigate("/login", { replace: true });
          return;
        }

        const meData = await meRes.json();
        const roomsData = await roomsRes.json();

        if (meRes.ok) {
          setUser(meData.data);
        }

        if (roomsRes.ok) {
          const formattedRooms: HangoutRoom[] = (roomsData.data as ApiRoom[]).map(
            (room) => ({
              roomId: room._id,
              roomCode: room.roomCode,
              title: room.title,
              hostId: room.hostId,
              status: room.status,
              createdAt: new Date(room.createdAt),
              participants: room.participants || [],
            })
          );
          setRooms(formattedRooms);
        } else {
          setError(roomsData?.message || "Could not load your rooms.");
        }
      } catch {
        setError("Could not connect to the server. Is the backend running?");
      } finally {
        setIsLoading(false);
      }
    };

    loadDashboard();
  }, [navigate]);

  // Add newly created room to the top of the list
  const handleCreateRoom = (newRoom: HangoutRoom) => {
    setRooms((prevRooms) => [newRoom, ...prevRooms]);
  };

  // Log out user by clearing cookies and refreshToken on the backend
  const handleLogout = async () => {
    try {
      setIsLoggingOut(true);
      await fetch(`${API_URL}/api/auth/logout`, {
        method: "POST",
        credentials: "include",
      });
    } finally {
      setIsLoggingOut(false);
      navigate("/login", { replace: true });
    }
  };

  // Delete a room created by the logged-in user
  const handleDeleteRoom = async (roomCode: string) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete room ${roomCode}?`
    );
    if (!confirmed) return;

    try {
      setDeletingCode(roomCode);
      setError("");

      const res = await fetch(`${API_URL}/api/rooms/${roomCode}`, {
        method: "DELETE",
        credentials: "include",
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data?.message || "Could not delete room.");
        return;
      }

      setRooms((prevRooms) =>
        prevRooms.filter((room) => room.roomCode !== roomCode)
      );
    } catch {
      setError("Could not connect to the server. Is the backend running?");
    } finally {
      setDeletingCode(null);
    }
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

          <div className="flex items-center gap-3">
            {user && (
              <span className="hidden text-xs text-[var(--cozy-text-muted)] sm:inline">
                {user.name}
              </span>
            )}

            <button
              type="button"
              onClick={handleLogout}
              disabled={isLoggingOut}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[var(--cozy-border)] px-4 py-2 text-xs font-medium text-[var(--cozy-text-muted)] transition-colors hover:bg-[var(--cozy-surface-hover)] hover:text-[var(--cozy-text)] disabled:cursor-not-allowed disabled:opacity-60"
            >
              <LogOut className="h-3.5 w-3.5" />
              {isLoggingOut ? "Logging out..." : "Logout"}
            </button>
          </div>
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
              {user ? `Welcome back, ${user.name}` : "Welcome to your living room"}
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
              Rooms you have created with your account.
            </p>
          </div>

          {error && (
            <p className="mb-4 text-sm text-[var(--cozy-coral)]">{error}</p>
          )}

          {isLoading ? (
            <div className="rounded-3xl border border-[var(--cozy-border)] bg-[var(--cozy-surface)] p-8 text-center text-sm text-[var(--cozy-text-muted)]">
              Loading your rooms...
            </div>
          ) : rooms.length === 0 ? (
            <div className="rounded-3xl border border-[var(--cozy-border)] bg-[var(--cozy-surface)] p-8 text-center text-sm text-[var(--cozy-text-muted)]">
              You haven&apos;t created any rooms yet. Start one above!
            </div>
          ) : (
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
                    <div className="flex items-center gap-4">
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

                      <button
                        type="button"
                        onClick={() => handleDeleteRoom(room.roomCode)}
                        disabled={deletingCode === room.roomCode}
                        className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-[var(--cozy-coral)] transition-opacity hover:opacity-80 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        {deletingCode === room.roomCode ? "Deleting..." : "Delete"}
                      </button>
                    </div>

                    <Link
                      to={`/room/${room.roomCode}/lobby`}
                      state={{ isHost: true }}
                      className="rounded-full bg-[var(--cozy-ink-btn)] px-4 py-2 text-xs font-semibold text-[var(--cozy-ink-btn-text)] transition-colors hover:bg-[var(--cozy-ink-btn-hover)]"
                    >
                      Enter lobby
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
};

export default DashboardPage;
