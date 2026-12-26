import { useEffect, useRef, type RefObject } from "react";
import { Mic, MicOff, MonitorUp, Video, VideoOff } from "lucide-react";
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
};

const VideoGrid = ({
  participants,
  localVideoRef,
  mediaError,
}: VideoGridProps) => {
  return (
    <div
      className={`grid h-full min-h-[380px] grid-cols-1 gap-3 sm:gap-4 ${
        participants.length > 1 ? "md:grid-cols-2" : ""
      }`}
    >
      {participants.map((person) => {
        const isMe = person.id === "me";
        const showRemoteVideo = !isMe && person.stream && !person.isCameraOff;
        const showFallback = isMe
          ? person.isCameraOff || Boolean(mediaError)
          : !person.stream || person.isCameraOff;

        return (
          <div
            key={person.id}
            className="relative flex min-h-[220px] items-center justify-center overflow-hidden rounded-3xl border border-[var(--cozy-border)] bg-[var(--cozy-surface)]"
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
            {!isMe && person.stream && (
              <RemoteVideo stream={person.stream} hidden={!showRemoteVideo} />
            )}

            {/* Fallback when camera is off, blocked, or connecting */}
            {showFallback && (
              <div className="flex flex-col items-center gap-3 px-4 text-center text-[var(--cozy-text-muted)]">
                <div className="flex h-20 w-20 items-center justify-center rounded-full border border-[var(--cozy-border)] bg-[var(--cozy-surface-2)]">
                  {person.isCameraOff || (isMe && mediaError) ? (
                    <VideoOff className="h-8 w-8" />
                  ) : (
                    <Video className="h-8 w-8" />
                  )}
                </div>
                <p className="text-xs">
                  {isMe && mediaError
                    ? mediaError
                    : person.isCameraOff
                      ? "Camera is off"
                      : "Connecting video..."}
                </p>
              </div>
            )}

            {/* Screen share badge */}
            {person.isScreenSharing && (
              <div className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-[var(--cozy-accent)] px-3 py-1 text-xs font-medium text-white">
                <MonitorUp className="h-3.5 w-3.5" />
                Sharing screen
              </div>
            )}

            {/* Name & mic badge */}
            <div className="absolute bottom-4 left-4 inline-flex items-center gap-2 rounded-full bg-black/55 px-3.5 py-1.5 text-xs font-medium text-[#FFFDF9] backdrop-blur-sm">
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
};

export default VideoGrid;
