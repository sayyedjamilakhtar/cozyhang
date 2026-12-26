import {
  MessageSquare,
  Mic,
  MicOff,
  MonitorUp,
  PhoneOff,
  Video,
  VideoOff,
} from "lucide-react";

type RoomControlsProps = {
  roomCode?: string;
  isMuted: boolean;
  isCameraOff: boolean;
  isScreenSharing: boolean;
  isChatOpen: boolean;
  unreadCount: number;
  onToggleMute: () => void;
  onToggleCamera: () => void;
  onToggleScreenShare: () => void;
  onToggleChat: () => void;
  onLeave: () => void;
};

const RoomControls = ({
  roomCode,
  isMuted,
  isCameraOff,
  isScreenSharing,
  isChatOpen,
  unreadCount,
  onToggleMute,
  onToggleCamera,
  onToggleScreenShare,
  onToggleChat,
  onLeave,
}: RoomControlsProps) => {
  return (
    <footer className="shrink-0 border-t border-[var(--cozy-border)]/70 bg-[var(--cozy-bg)] px-4 py-3.5 sm:px-6">
      <div className="flex items-center justify-between gap-3">
        {/* Left: Room code (hidden on small mobile) */}
        <p className="hidden tabular-nums text-xs text-[var(--cozy-text-muted)] md:block">
          {roomCode}
        </p>

        {/* Center: Main room controls */}
        <div className="mx-auto flex items-center gap-2.5 sm:gap-3">
          <button
            type="button"
            onClick={onToggleMute}
            aria-label={isMuted ? "Unmute microphone" : "Mute microphone"}
            className={`flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border transition-colors ${
              isMuted
                ? "border-[var(--cozy-coral)] bg-[var(--cozy-coral)]/20 text-[var(--cozy-coral)]"
                : "border-[var(--cozy-border)] bg-[var(--cozy-surface)] text-[var(--cozy-text)] hover:bg-[var(--cozy-surface-hover)]"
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
            onClick={onToggleCamera}
            aria-label={isCameraOff ? "Turn camera on" : "Turn camera off"}
            className={`flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border transition-colors ${
              isCameraOff
                ? "border-[var(--cozy-coral)] bg-[var(--cozy-coral)]/20 text-[var(--cozy-coral)]"
                : "border-[var(--cozy-border)] bg-[var(--cozy-surface)] text-[var(--cozy-text)] hover:bg-[var(--cozy-surface-hover)]"
            }`}
          >
            {isCameraOff ? (
              <VideoOff className="h-5 w-5" />
            ) : (
              <Video className="h-5 w-5" />
            )}
          </button>

          <button
            type="button"
            onClick={onToggleScreenShare}
            aria-label={isScreenSharing ? "Stop screen share" : "Share screen"}
            className={`flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border transition-colors ${
              isScreenSharing
                ? "border-[var(--cozy-accent)] bg-[var(--cozy-accent)]/20 text-[var(--cozy-accent-text)]"
                : "border-[var(--cozy-border)] bg-[var(--cozy-surface)] text-[var(--cozy-text)] hover:bg-[var(--cozy-surface-hover)]"
            }`}
          >
            <MonitorUp className="h-5 w-5" />
          </button>

          <button
            type="button"
            onClick={onLeave}
            className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-full bg-[var(--cozy-coral)] px-5 text-sm font-semibold text-white transition-opacity hover:opacity-90"
          >
            <PhoneOff className="h-4 w-4" />
            <span className="hidden sm:inline">Leave</span>
          </button>
        </div>

        {/* Right: Chat toggle with unread badge */}
        <button
          type="button"
          onClick={onToggleChat}
          aria-label={isChatOpen ? "Close chat" : "Open chat"}
          className={`relative flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full border transition-colors ${
            isChatOpen
              ? "border-[var(--cozy-accent)] bg-[var(--cozy-accent)] text-white"
              : "border-[var(--cozy-border)] bg-[var(--cozy-surface)] text-[var(--cozy-text)] hover:bg-[var(--cozy-surface-hover)]"
          }`}
        >
          <MessageSquare className="h-5 w-5" />
          {!isChatOpen && unreadCount > 0 && (
            <span className="tabular-nums absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-[var(--cozy-coral)] px-1 text-[11px] font-bold text-white">
              {unreadCount > 9 ? "9+" : unreadCount}
            </span>
          )}
        </button>
      </div>
    </footer>
  );
};

export default RoomControls;
