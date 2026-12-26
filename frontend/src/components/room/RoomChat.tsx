import { useEffect, useRef, useState, type FormEvent } from "react";
import { MessageSquare, Minus, Send } from "lucide-react";
import type { ChatMessage } from "./room.types";

type RoomChatProps = {
  messages: ChatMessage[];
  participantCount: number;
  currentUserId: string;
  onSendMessage: (text: string) => void;
  onClose: () => void;
};

const RoomChat = ({
  messages,
  participantCount,
  currentUserId,
  onSendMessage,
  onClose,
}: RoomChatProps) => {
  const [chatInput, setChatInput] = useState("");
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  // Auto-scroll to latest message when chat opens or a new message arrives
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const text = chatInput.trim();
    if (!text) return;

    onSendMessage(text);
    setChatInput("");
  };

  return (
    <aside
      aria-label="Room chat"
      className="cozy-shadow-lg fixed bottom-24 right-3 z-30 flex h-[400px] w-[calc(100%-1.5rem)] max-w-sm flex-col overflow-hidden rounded-3xl border border-[var(--cozy-border)] bg-[var(--cozy-surface)] sm:right-6"
    >
      {/* Header */}
      <div className="flex items-center justify-between border-b border-[var(--cozy-border)] px-4 py-3.5">
        <div className="flex items-center gap-3">
          <div className="relative flex h-9 w-9 items-center justify-center rounded-full bg-[var(--cozy-accent)] text-white">
            <MessageSquare className="h-4 w-4" />
            <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-[var(--cozy-surface)] bg-[var(--cozy-sage)]" />
          </div>
          <div>
            <p className="text-sm font-semibold text-[var(--cozy-text)]">
              Room Chat
            </p>
            <p className="text-xs text-[var(--cozy-text-muted)]">
              {participantCount === 1
                ? "1 person in room"
                : `${participantCount} people in room`}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Minimize chat"
          className="cursor-pointer rounded-full p-1.5 text-[var(--cozy-text-muted)] transition-colors hover:bg-[var(--cozy-surface-hover)] hover:text-[var(--cozy-text)]"
        >
          <Minus className="h-4 w-4" />
        </button>
      </div>

      {/* Messages list */}
      <div className="flex-1 space-y-2 overflow-y-auto p-4">
        {messages.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center text-center">
            <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-2xl border border-[var(--cozy-accent)]/25 bg-[var(--cozy-accent)]/10 text-[var(--cozy-accent-text)]">
              <MessageSquare className="h-5 w-5" />
            </div>
            <p className="font-display text-base font-semibold text-[var(--cozy-text)]">
              Say hello to the room
            </p>
            <p className="mt-1 max-w-[220px] text-xs text-[var(--cozy-text-muted)]">
              Drop commentary, reactions, or links while you watch together.
            </p>
          </div>
        ) : (
          messages.map((msg, index) => {
            const isMine = msg.senderId === currentUserId;
            const prevMsg = messages[index - 1];
            const showHeader = !prevMsg || prevMsg.senderId !== msg.senderId;

            return (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  isMine ? "items-end" : "items-start"
                } ${showHeader && index > 0 ? "mt-3" : ""}`}
              >
                {showHeader && (
                  <div className="mb-1 flex items-center gap-2 px-1 text-xs">
                    <span className="font-semibold text-[var(--cozy-text)]">
                      {isMine ? "You" : msg.sender}
                    </span>
                    <span className="text-[var(--cozy-text-muted)]">
                      {msg.time}
                    </span>
                  </div>
                )}

                <div
                  className={`max-w-[82%] break-words px-4 py-2.5 text-sm ${
                    isMine
                      ? "rounded-2xl rounded-br-sm bg-[var(--cozy-accent)] text-white"
                      : "rounded-2xl rounded-bl-sm border border-[var(--cozy-border)] bg-[var(--cozy-surface-2)] text-[var(--cozy-text)]"
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            );
          })
        )}
        <div ref={chatEndRef} />
      </div>

      {/* Input bar */}
      <form
        onSubmit={handleSubmit}
        className="flex items-center gap-2 border-t border-[var(--cozy-border)] p-3"
      >
        <input
          type="text"
          placeholder="Write a message..."
          value={chatInput}
          onChange={(e) => setChatInput(e.target.value)}
          className="flex-1 rounded-full border border-[var(--cozy-border)] bg-[var(--cozy-bg)] px-4 py-2 text-sm text-[var(--cozy-text)] placeholder:text-[var(--cozy-text-muted)]/70 focus:border-[var(--cozy-accent)] focus:outline-none"
        />
        <button
          type="submit"
          aria-label="Send message"
          className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[var(--cozy-accent)] text-white transition-colors hover:bg-[var(--cozy-accent-hover)]"
        >
          <Send className="h-4 w-4" />
        </button>
      </form>
    </aside>
  );
};

export default RoomChat;
