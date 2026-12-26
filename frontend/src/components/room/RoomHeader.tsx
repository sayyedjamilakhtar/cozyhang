import { useState } from "react";
import { Link } from "react-router";
import { Check, Copy } from "lucide-react";
import { assets } from "../../lib/assets";

type RoomHeaderProps = {
  roomCode?: string;
  isConnected: boolean;
};

const RoomHeader = ({ roomCode, isConnected }: RoomHeaderProps) => {
  const [copied, setCopied] = useState(false);

  const handleCopyInvite = async () => {
    const inviteUrl = `${window.location.origin}/room/${roomCode}/lobby`;
    await navigator.clipboard.writeText(inviteUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <header className="shrink-0 border-b border-[var(--cozy-border)]/70 bg-[var(--cozy-bg)] px-4 py-3 sm:px-6">
      <div className="flex items-center justify-between gap-4">
        {/* Left: Logo + Room code */}
        <div className="flex min-w-0 items-center gap-3">
          <Link to="/dashboard" className="shrink-0">
            <img
              src={assets.logo}
              alt="CozyHang"
              className="h-6 w-auto object-contain sm:h-7"
            />
          </Link>
          <span className="hidden h-5 w-px bg-[var(--cozy-border)] sm:inline-block" />
          <h1 className="font-display truncate text-base font-semibold text-[var(--cozy-text)] sm:text-lg">
            Room {roomCode}
          </h1>
        </div>

        {/* Center: Connection badge */}
        <div className="hidden items-center gap-2 text-xs text-[var(--cozy-text-muted)] md:flex">
          <span
            className={`h-2 w-2 rounded-full ${
              isConnected ? "bg-[var(--cozy-sage)]" : "bg-[var(--cozy-amber)]"
            }`}
          />
          {isConnected ? "Connected" : "Connecting..."}
        </div>

        {/* Right: Copy invite */}
        <button
          type="button"
          onClick={handleCopyInvite}
          className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-[var(--cozy-border)] bg-[var(--cozy-surface)] px-3.5 py-2 text-xs font-medium text-[var(--cozy-text)] transition-colors hover:bg-[var(--cozy-surface-hover)]"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-[var(--cozy-sage)]" />
              Copied
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Copy invite</span>
            </>
          )}
        </button>
      </div>
    </header>
  );
};

export default RoomHeader;
