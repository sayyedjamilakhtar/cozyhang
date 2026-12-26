import { useEffect, useRef, useState } from "react";
import { Maximize2, Minimize2, MonitorUp, Square } from "lucide-react";

type ScreenShareViewProps = {
  stream: MediaStream | null;
  presenterName: string;
  isLocalPresenter: boolean;
  onStopSharing: () => void;
};

const ScreenShareView = ({
  stream,
  presenterName,
  isLocalPresenter,
  onStopSharing,
}: ScreenShareViewProps) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Attach the screen stream to the <video> element
  useEffect(() => {
    if (videoRef.current && stream) {
      videoRef.current.srcObject = stream;
    }
  }, [stream]);

  // Keep fullscreen icon synced if the user presses Esc
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () => {
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
    };
  }, []);

  const toggleFullscreen = async () => {
    if (!containerRef.current) return;

    if (!document.fullscreenElement) {
      await containerRef.current.requestFullscreen();
    } else {
      await document.exitFullscreen();
    }
  };

  return (
    <div
      ref={containerRef}
      className="flex h-full min-h-[300px] flex-col overflow-hidden rounded-3xl border border-[var(--cozy-border)] bg-[var(--cozy-surface)]"
    >
      {/* Top header bar */}
      <div className="flex shrink-0 items-center justify-between gap-3 border-b border-[var(--cozy-border)]/70 px-4 py-3">
        <div className="flex min-w-0 items-center gap-2 text-xs font-medium text-[var(--cozy-text)] sm:text-sm">
          <MonitorUp className="h-4 w-4 shrink-0 text-[var(--cozy-sage)]" />
          <span className="truncate">
            {isLocalPresenter
              ? "You are sharing your screen"
              : `${presenterName} is sharing their screen`}
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {isLocalPresenter && (
            <button
              type="button"
              onClick={onStopSharing}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[var(--cozy-coral)] px-3.5 py-1.5 text-xs font-semibold text-white transition-opacity hover:opacity-90"
            >
              <Square className="h-3 w-3 fill-current" />
              Stop sharing
            </button>
          )}

          <button
            type="button"
            onClick={toggleFullscreen}
            aria-label={isFullscreen ? "Exit fullscreen" : "Fullscreen"}
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[var(--cozy-border)] text-[var(--cozy-text-muted)] transition-colors hover:bg-[var(--cozy-surface-hover)] hover:text-[var(--cozy-text)]"
          >
            {isFullscreen ? (
              <Minimize2 className="h-4 w-4" />
            ) : (
              <Maximize2 className="h-4 w-4" />
            )}
          </button>
        </div>
      </div>

      {/* Shared screen video */}
      <div className="relative flex flex-1 items-center justify-center overflow-hidden bg-black">
        {stream ? (
          <video
            ref={videoRef}
            autoPlay
            playsInline
            // Local sharer is muted to avoid hearing their own tab audio twice
            muted={isLocalPresenter}
            className="h-full w-full object-contain"
          />
        ) : (
          <p className="text-xs text-[var(--cozy-text-muted)]">
            Waiting for shared screen...
          </p>
        )}
      </div>
    </div>
  );
};

export default ScreenShareView;
