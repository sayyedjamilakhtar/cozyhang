import { useEffect, useRef, type RefObject } from "react";
import { Mic, MicOff, MonitorUp, Users, Video, VideoOff } from "lucide-react";
import type { RoomParticipantView } from "./room.types";

// Attaches a remote peer's MediaStream to a <video> element (unmuted so you hear them)
const RemoteVideo = ({
  stream,
  hidden,
}: {
  stream: MediaStream;
  hidden: boolean;
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.srcObject = stream;
    }
  }, [stream]);

  return (
    <video
      ref={videoRef}
      autoPlay
      playsInline
      className={`h-full w-full object-cover ${hidden ? "hidden" : "block"}`}
    />
  );
};

type VideoGridProps = {
  participants: RoomParticipantView[];
  localVideoRef: RefObject<HTMLVideoElement | null>;
  mediaError: string;
  compact?: boolean;
};

const VideoGrid = ({
  participants,
  localVideoRef,
  mediaError,
  compact = false,
}: VideoGridProps) => {
  const gridContent = (
    <div
      className={`grid gap-3 ${
        compact
          ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-1"
          : `h-full min-h-[380px] grid-cols-1 sm:gap-4 ${
              participants.length > 1 ? "md:grid-cols-2" : ""
            }`
      }`}
    >
      {participants.map((person) => {
        const isMe = person.id === "me";
        // When a remote user is sharing their screen, their stream plays in ScreenShareView
        const showRemoteVideo =
          !isMe && person.stream && !person.isCameraOff && !person.isScreenSharing;
        const showFallback = isMe
          ? person.isCameraOff || Boolean(mediaError)
          : !person.stream || person.isCameraOff || person.isScreenSharing;

        return (
          <div
            key={person.id}
            className={`relative flex items-center justify-center overflow-hidden rounded-2xl border border-[var(--cozy-border)] bg-[var(--cozy-surface)] ${
              compact ? "aspect-video" : "min-h-[220px] rounded-3xl"
            }`}
          >
            {/* Local video (muted so you don't hear echo) */}
            {isMe && (
              <video
                ref={localVideoRef}
                autoPlay
                playsInline
                muted
                className={`h-full w-full -scale-x-100 object-cover ${
                  person.isCameraOff || mediaError ? "hidden" : "block"
                }`}
              />
            )}

            {/* Remote peer live video */}
            {!isMe && person.stream && !person.isScreenSharing && (
              <RemoteVideo stream={person.stream} hidden={!showRemoteVideo} />
            )}

            {/* Fallback when camera is off, blocked, sharing screen, or connecting */}
            {showFallback && (
              <div className="flex flex-col items-center gap-2 px-4 text-center text-[var(--cozy-text-muted)]">
                <div
                  className={`flex items-center justify-center rounded-full border border-[var(--cozy-border)] bg-[var(--cozy-surface-2)] ${
                    compact ? "h-12 w-12" : "h-20 w-20"
                  }`}
                >
                  {!isMe && person.isScreenSharing ? (
                    <MonitorUp className={compact ? "h-5 w-5" : "h-8 w-8"} />
                  ) : person.isCameraOff || (isMe && mediaError) ? (
                    <VideoOff className={compact ? "h-5 w-5" : "h-8 w-8"} />
                  ) : (
                    <Video className={compact ? "h-5 w-5" : "h-8 w-8"} />
                  )}
                </div>
                <p className="text-xs">
                  {!isMe && person.isScreenSharing
                    ? "Sharing screen"
                    : isMe && mediaError
                      ? mediaError
                      : person.isCameraOff
                        ? "Camera is off"
                        : "Connecting video..."}
                </p>
              </div>
            )}

            {/* Screen share badge */}
            {person.isScreenSharing && !compact && (
              <div className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-[var(--cozy-accent)] px-3 py-1 text-xs font-medium text-white">
                <MonitorUp className="h-3.5 w-3.5" />
                Sharing screen
              </div>
            )}

            {/* Name & mic badge */}
            <div className="absolute bottom-3 left-3 inline-flex items-center gap-2 rounded-full bg-black/55 px-3 py-1 text-xs font-medium text-[#FFFDF9] backdrop-blur-sm">
              <span>{person.name}</span>
              {person.isMuted ? (
                <MicOff className="h-3.5 w-3.5 text-[var(--cozy-coral)]" />
              ) : (
                <Mic className="h-3.5 w-3.5 text-[var(--cozy-sage)]" />
              )}
            </div>
          </div>
        );
      })}
    </div>
  );

  // Right sidebar wrapper when screen share is active
  if (compact) {
    return (
      <div className="flex h-full flex-col overflow-hidden rounded-3xl border border-[var(--cozy-border)] bg-[var(--cozy-surface)]">
        <div className="flex shrink-0 items-center justify-between border-b border-[var(--cozy-border)]/70 px-4 py-3">
          <div className="flex items-center gap-2 text-xs font-medium text-[var(--cozy-text)] sm:text-sm">
            <Users className="h-4 w-4 text-[var(--cozy-accent-text)]" />
            People in room
          </div>
          <span className="tabular-nums text-xs text-[var(--cozy-text-muted)]">
            {participants.length}
          </span>
        </div>

        <div className="flex-1 overflow-y-auto p-3">{gridContent}</div>
      </div>
    );
  }

  return gridContent;
};

export default VideoGrid;
