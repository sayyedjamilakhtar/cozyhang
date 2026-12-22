import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Copy,
  Lock,
  Mic,
  MicOff,
  Users,
  Video,
  VideoOff,
} from "lucide-react";
import { assets } from "../lib/assets";

type LobbyLocationState = {
  isHost?: boolean;
};

const LobbyPage = () => {
  const { roomCode } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  // Read isHost passed from CreateRoomForm (defaults to false for guests)
  const isHost = Boolean((location.state as LobbyLocationState | null)?.isHost);

  const [displayName, setDisplayName] = useState("");
  const [isMuted, setIsMuted] = useState(false);
  const [isCameraOff, setIsCameraOff] = useState(false);
  const [mediaError, setMediaError] = useState("");
  const [copied, setCopied] = useState(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Request camera and microphone when the Lobby page opens
  useEffect(() => {
    let isCancelled = false;

    const startCamera = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: true,
        });

        // If the user left the page before permission was granted, stop tracks right away
        if (isCancelled) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }

        streamRef.current = stream;

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch {
        setMediaError(
          "Could not access camera or microphone. Check your browser permissions.",
        );
      }
    };

    startCamera();

    // Cleanup: turn off camera & mic when leaving the Lobby
    return () => {
      isCancelled = true;
      streamRef.current?.getTracks().forEach((track) => track.stop());
    };
  }, []);

  // Turn microphone track on/off
  const toggleMute = () => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);

    streamRef.current?.getAudioTracks().forEach((track) => {
      track.enabled = !nextMuted;
    });
  };

  // Turn camera track on/off
  const toggleCamera = () => {
    const nextCameraOff = !isCameraOff;
    setIsCameraOff(nextCameraOff);

    streamRef.current?.getVideoTracks().forEach((track) => {
      track.enabled = !nextCameraOff;
    });
  };

  // Copy invite link for this room
  const handleCopyInvite = async () => {
    const inviteUrl = `${window.location.origin}/room/${roomCode}/lobby`;
    await navigator.clipboard.writeText(inviteUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Enter the room
  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const finalName = displayName.trim() || "Guest";

    // Stop lobby preview stream before navigating into the room
    streamRef.current?.getTracks().forEach((track) => track.stop());

    navigate(`/room/${roomCode}`, {
      state: {
        displayName: finalName,
        isMuted,
        isCameraOff,
        isHost,
      },
    });
  };

  return (
    <div className="cozy-grain min-h-screen bg-[var(--cozy-bg)] text-[var(--cozy-text)]">
      {/* Simple top bar */}
      <header className="border-b border-[var(--cozy-border)]/70">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <Link to="/" className="shrink-0">
            <img
              src={assets.logo}
              alt="CozyHang"
              className="h-7 w-auto object-contain"
            />
          </Link>

          <Link
            to="/dashboard"
            className="inline-flex items-center gap-1.5 text-sm text-[var(--cozy-text-muted)] transition-colors hover:text-[var(--cozy-text)]"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to dashboard
          </Link>
        </div>
      </header>

      {/* Main 2-column lobby layout */}
      <main className="mx-auto grid max-w-6xl items-center gap-8 px-6 py-10 lg:grid-cols-12 lg:py-16">
        {/* Left column: Camera preview */}
        <div className="lg:col-span-7">
          <div className="cozy-shadow-lg relative aspect-video w-full overflow-hidden rounded-3xl border border-[var(--cozy-border)] bg-[var(--cozy-surface)]">
            {/* Local webcam preview (muted so you don't hear yourself) */}
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className={`h-full w-full -scale-x-100 object-cover ${isCameraOff || mediaError ? "hidden" : "block"
                }`}
            />

            {/* Fallback overlay when camera is off or blocked */}
            {(isCameraOff || mediaError) && (
              <div className="flex h-full w-full flex-col items-center justify-center px-6 text-center">
                <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full border border-[var(--cozy-border)] bg-[var(--cozy-surface-2)] text-[var(--cozy-text-muted)]">
                  <VideoOff className="h-7 w-7" />
                </div>
                <p className="text-sm font-medium text-[var(--cozy-text)]">
                  {mediaError ? "Camera unavailable" : "Camera is off"}
                </p>
                {mediaError && (
                  <p className="mt-2 max-w-sm text-xs text-[var(--cozy-text-muted)]">
                    {mediaError}
                  </p>
                )}
              </div>
            )}

            {/* Display name badge (bottom-left) */}
            <div className="absolute bottom-4 left-4 rounded-full bg-black/55 px-3.5 py-1.5 text-xs font-medium text-[#FFFDF9] backdrop-blur-sm">
              {displayName.trim() || "Guest"}
            </div>

            {/* Mic & Camera toggle buttons (bottom-center) */}
            <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 items-center gap-3">
              <button
                type="button"
                onClick={toggleMute}
                aria-label={isMuted ? "Unmute microphone" : "Mute microphone"}
                className={`flex h-12 w-12 cursor-pointer items-center justify-center rounded-full border transition-colors ${isMuted
                  ? "border-[var(--cozy-coral)] bg-[var(--cozy-coral)] text-white"
                  : "border-white/20 bg-black/55 text-white hover:bg-black/75"
                  }`}
              >
                {isMuted ? (
                  <MicOff className="h-5 w-5" />
                ) : (
                  <Mic className="h-5 w-5" />
                )}
              </button>

              <button
                type="button"
                onClick={toggleCamera}
                aria-label={isCameraOff ? "Turn camera on" : "Turn camera off"}
                className={`flex h-12 w-12 cursor-pointer items-center justify-center rounded-full border transition-colors ${isCameraOff
                  ? "border-[var(--cozy-coral)] bg-[var(--cozy-coral)] text-white"
                  : "border-white/20 bg-black/55 text-white hover:bg-black/75"
                  }`}
              >
                {isCameraOff ? (
                  <VideoOff className="h-5 w-5" />
                ) : (
                  <Video className="h-5 w-5" />
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Right column: Room details & join form */}
        <div className="lg:col-span-5">
          <div className="cozy-shadow rounded-3xl border border-[var(--cozy-border)] bg-[var(--cozy-surface)] p-7 sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold text-[var(--cozy-accent-text)]">
                  {isHost ? "You are hosting" : "Make yourself comfortable"}
                </p>
                <h1 className="font-display mt-1 text-3xl font-semibold text-[var(--cozy-text)]">
                  Ready when you are.
                </h1>
              </div>

              <button
                type="button"
                onClick={handleCopyInvite}
                className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 text-xs font-medium text-[var(--cozy-text-muted)] transition-colors hover:text-[var(--cozy-text)]"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[var(--cozy-sage)]" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    Copy invite
                  </>
                )}
              </button>
            </div>

            {/* Room info row */}
            <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 border-y border-[var(--cozy-border)]/70 py-4 text-xs text-[var(--cozy-text-muted)]">
              <span className="tabular-nums font-semibold tracking-wider text-[var(--cozy-text)]">
                {roomCode}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Users className="h-3.5 w-3.5" />
                Waiting to start
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Lock className="h-3.5 w-3.5" />
                Private
              </span>
            </div>

            {/* Display name & Join Room form */}
            <form onSubmit={handleSubmit} className="mt-6">
              <label
                htmlFor="displayName"
                className="mb-2 block text-sm font-medium text-[var(--cozy-text)]"
              >
                Your display name
              </label>

              <input
                id="displayName"
                type="text"
                placeholder="e.g. Maya"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full rounded-2xl border border-[var(--cozy-border)] bg-[var(--cozy-bg)] px-4 py-3 text-sm text-[var(--cozy-text)] placeholder:text-[var(--cozy-text-muted)]/70 focus:border-[var(--cozy-accent)] focus:outline-none focus:ring-2 focus:ring-[var(--cozy-accent)]/30"
              />

              <button
                type="submit"
                className="cozy-shadow mt-5 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[var(--cozy-accent)] px-6 py-3.5 text-sm font-semibold text-[#FFFDF9] transition-colors hover:bg-[var(--cozy-accent-hover)]"
              >
                Join Room
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>
      </main>
    </div>
  );
};

export default LobbyPage;
