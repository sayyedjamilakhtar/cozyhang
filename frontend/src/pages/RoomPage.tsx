import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router";
import { io, type Socket } from "socket.io-client";
import {
  Check,
  Copy,
  MessageSquare,
  Mic,
  MicOff,
  Minus,
  MonitorUp,
  PhoneOff,
  Send,
  Video,
  VideoOff,
} from "lucide-react";
import { assets } from "../lib/assets";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000";

// Fallback backup STUN servers if /api/ice-servers is unreachable
const FALLBACK_ICE_SERVERS: RTCConfiguration = {
  iceServers: [
    { urls: "stun:stun.l.google.com:19302" },
    { urls: "stun:stun1.l.google.com:19302" },
    { urls: "stun:stun.cloudflare.com:3478" },
  ],
};

type RoomLocationState = {
  displayName?: string;
  isMuted?: boolean;
  isCameraOff?: boolean;
  isHost?: boolean;
};

type RemoteParticipant = {
  socketId: string;
  userId: string;
  displayName: string;
  isMuted: boolean;
  isCameraOff: boolean;
};

type ChatMessage = {
  id: string;
  senderId?: string;
  sender: string;
  text: string;
  time: string;
};

// Get up to 2 uppercase initials for the toast avatar (e.g. "Maya Lin" -> "ML")
const getInitials = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("") || "?";

// Tiny video component that attaches a remote peer's MediaStream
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

const RoomPage = () => {
  const { roomCode } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  // Read initial choices passed from LobbyPage (with simple fallbacks)
  const roomState = (location.state as RoomLocationState | null) || {};
  const myName = roomState.displayName || "You";

  // Refs for stable values across re-renders
  const userIdRef = useRef<string>(crypto.randomUUID());
  const socketRef = useRef<Socket | null>(null);
  const localVideoRef = useRef<HTMLVideoElement | null>(null);
  const localStreamRef = useRef<MediaStream | null>(null);
  const peerConnectionsRef = useRef<Map<string, RTCPeerConnection>>(new Map());
  const iceConfigRef = useRef<RTCConfiguration>(FALLBACK_ICE_SERVERS);

  const [isConnected, setIsConnected] = useState(false);
  const [mediaError, setMediaError] = useState("");
  const [remoteParticipants, setRemoteParticipants] = useState<
    RemoteParticipant[]
  >([]);
  const [remoteStreams, setRemoteStreams] = useState<
    Record<string, MediaStream>
  >({});

  const [isMuted, setIsMuted] = useState(Boolean(roomState.isMuted));
  const [isCameraOff, setIsCameraOff] = useState(Boolean(roomState.isCameraOff));
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  // Chat state + unread badge & toast popup
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState("");
  const [unreadCount, setUnreadCount] = useState(0);
  const [toastMessage, setToastMessage] = useState<ChatMessage | null>(null);

  const isChatOpenRef = useRef(isChatOpen);
  const toastTimerRef = useRef<number | null>(null);
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  // Auto-scroll to latest message when opening chat or receiving a message
  useEffect(() => {
    if (isChatOpen) {
      chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isChatOpen]);

  // Keep latest chat open/closed value available inside the socket listener
  useEffect(() => {
    isChatOpenRef.current = isChatOpen;
    if (isChatOpen) {
      setUnreadCount(0);
      setToastMessage(null);
    }
  }, [isChatOpen]);

  const handleToggleChat = () => {
    setIsChatOpen((prev) => {
      const nextOpen = !prev;
      if (nextOpen) {
        setUnreadCount(0);
        setToastMessage(null);
      }
      return nextOpen;
    });
  };

  // Start local camera/mic FIRST, then connect Socket.IO + WebRTC
  // (Ensures local media tracks exist before creating peer offers)
  useEffect(() => {
    if (!roomCode) return;

    let isCancelled = false;
    let socket: Socket | null = null;

    // Close and remove a single remote peer connection
    const closePeerConnection = (peerSocketId: string) => {
      const pc = peerConnectionsRef.current.get(peerSocketId);
      if (pc) {
        pc.close();
        peerConnectionsRef.current.delete(peerSocketId);
      }
      setRemoteStreams((prev) => {
        if (!(peerSocketId in prev)) return prev;
        const copy = { ...prev };
        delete copy[peerSocketId];
        return copy;
      });
    };

    // Create (or reuse) an RTCPeerConnection for one remote user
    const createPeerConnection = (peerSocketId: string) => {
      const existing = peerConnectionsRef.current.get(peerSocketId);
      if (existing) return existing;

      const pc = new RTCPeerConnection(iceConfigRef.current);

      // Attach our camera & mic tracks so the other person receives them
      if (localStreamRef.current) {
        localStreamRef.current.getTracks().forEach((track) => {
          pc.addTrack(track, localStreamRef.current!);
        });
      }

      // Send discovered ICE network candidates to the other peer via Socket.IO
      pc.onicecandidate = (event) => {
        if (event.candidate) {
          socket?.emit("webrtc-ice-candidate", {
            to: peerSocketId,
            candidate: event.candidate,
          });
        }
      };

      // Receive the other person's live video/audio stream
      pc.ontrack = (event) => {
        const [stream] = event.streams;
        if (stream) {
          setRemoteStreams((prev) => ({
            ...prev,
            [peerSocketId]: stream,
          }));
        }
      };

      peerConnectionsRef.current.set(peerSocketId, pc);
      return pc;
    };

    const initRoom = async () => {
      // 1. Get local webcam & microphone
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: true,
        });

        if (isCancelled) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }

        // Apply initial mute/camera state chosen in the lobby
        stream.getAudioTracks().forEach((track) => {
          track.enabled = !roomState.isMuted;
        });
        stream.getVideoTracks().forEach((track) => {
          track.enabled = !roomState.isCameraOff;
        });

        localStreamRef.current = stream;

        if (localVideoRef.current) {
          localVideoRef.current.srcObject = stream;
        }
      } catch {
        if (!isCancelled) {
          setMediaError(
            "Could not access camera or microphone. Check browser permissions."
          );
        }
      }

      if (isCancelled) return;

      // 1b. Fetch STUN + short-lived TURN credentials from protected backend route
      try {
        const res = await fetch(`${API_URL}/api/ice-servers`, {
          credentials: "include",
        });
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data.data) && data.data.length > 0) {
            iceConfigRef.current = { iceServers: data.data };
          }
        }
      } catch {
        // Keep FALLBACK_ICE_SERVERS if request fails
      }

      if (isCancelled) return;

      // 2. Connect to Socket.IO after local media is ready
      socket = io(API_URL, { withCredentials: true });
      socketRef.current = socket;

      socket.on("connect", () => {
        setIsConnected(true);
        socket?.emit("join-room", {
          roomCode,
          userId: userIdRef.current,
          displayName: myName,
          isMuted: Boolean(roomState.isMuted),
          isCameraOff: Boolean(roomState.isCameraOff),
        });
      });

      socket.on("disconnect", () => {
        setIsConnected(false);
      });

      // Newcomer receives everyone already in the room -> send WebRTC offers to each
      socket.on(
        "room-participants",
        async (existingUsers: RemoteParticipant[]) => {
          setRemoteParticipants(existingUsers);

          for (const person of existingUsers) {
            const pc = createPeerConnection(person.socketId);
            const offer = await pc.createOffer();
            await pc.setLocalDescription(offer);

            socket?.emit("webrtc-offer", {
              to: person.socketId,
              offer,
            });
          }
        }
      );

      // Existing user sees a newcomer join (they will send us an offer shortly)
      socket.on("user-joined", (newUser: RemoteParticipant) => {
        setRemoteParticipants((prev) => {
          if (prev.some((person) => person.socketId === newUser.socketId)) {
            return prev;
          }
          return [...prev, newUser];
        });
      });

      // Receive WebRTC offer -> reply with an answer
      socket.on(
        "webrtc-offer",
        async ({
          from,
          offer,
        }: {
          from: string;
          offer: RTCSessionDescriptionInit;
        }) => {
          const pc = createPeerConnection(from);
          await pc.setRemoteDescription(new RTCSessionDescription(offer));
          const answer = await pc.createAnswer();
          await pc.setLocalDescription(answer);

          socket?.emit("webrtc-answer", {
            to: from,
            answer,
          });
        }
      );

      // Receive WebRTC answer -> finish handshake
      socket.on(
        "webrtc-answer",
        async ({
          from,
          answer,
        }: {
          from: string;
          answer: RTCSessionDescriptionInit;
        }) => {
          const pc = peerConnectionsRef.current.get(from);
          if (pc) {
            await pc.setRemoteDescription(new RTCSessionDescription(answer));
          }
        }
      );

      // Receive ICE network candidate -> add to peer connection
      socket.on(
        "webrtc-ice-candidate",
        async ({
          from,
          candidate,
        }: {
          from: string;
          candidate: RTCIceCandidateInit;
        }) => {
          const pc = peerConnectionsRef.current.get(from);
          if (pc && candidate) {
            try {
              await pc.addIceCandidate(new RTCIceCandidate(candidate));
            } catch (err) {
              console.error("Failed to add ICE candidate:", err);
            }
          }
        }
      );

      // Keep remote mic/camera icons synced in real time
      socket.on(
        "media-state-changed",
        ({
          socketId,
          isMuted: remoteMuted,
          isCameraOff: remoteCameraOff,
        }: {
          socketId: string;
          isMuted: boolean;
          isCameraOff: boolean;
        }) => {
          setRemoteParticipants((prev) =>
            prev.map((person) =>
              person.socketId === socketId
                ? {
                    ...person,
                    isMuted: remoteMuted,
                    isCameraOff: remoteCameraOff,
                  }
                : person
            )
          );
        }
      );

      // Another user left this room -> close their peer connection & remove tile
      socket.on("user-left", ({ socketId }: { socketId: string }) => {
        closePeerConnection(socketId);
        setRemoteParticipants((prev) =>
          prev.filter((person) => person.socketId !== socketId)
        );
      });

      // Receive live chat messages scoped to this room
      socket.on("receive-message", (newMessage: ChatMessage) => {
        setMessages((prev) => [...prev, newMessage]);

        if (!isChatOpenRef.current) {
          setUnreadCount((prev) => prev + 1);
          setToastMessage(newMessage);

          if (toastTimerRef.current) {
            window.clearTimeout(toastTimerRef.current);
          }
          toastTimerRef.current = window.setTimeout(() => {
            setToastMessage(null);
          }, 4000);
        }
      });
    };

    initRoom();

    // Cleanup: close all peer connections, stop camera/mic, disconnect socket
    return () => {
      isCancelled = true;
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
      peerConnectionsRef.current.forEach((pc) => pc.close());
      peerConnectionsRef.current.clear();
      localStreamRef.current?.getTracks().forEach((track) => track.stop());
      localStreamRef.current = null;
      socket?.emit("leave-room");
      socket?.disconnect();
      socketRef.current = null;
    };
  }, [roomCode, myName]);

  // Toggle real microphone track on/off and notify room
  const handleToggleMute = () => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);

    localStreamRef.current?.getAudioTracks().forEach((track) => {
      track.enabled = !nextMuted;
    });

    socketRef.current?.emit("media-state-changed", {
      roomCode,
      isMuted: nextMuted,
      isCameraOff,
    });
  };

  // Toggle real camera track on/off and notify room
  const handleToggleCamera = () => {
    const nextCameraOff = !isCameraOff;
    setIsCameraOff(nextCameraOff);

    localStreamRef.current?.getVideoTracks().forEach((track) => {
      track.enabled = !nextCameraOff;
    });

    socketRef.current?.emit("media-state-changed", {
      roomCode,
      isMuted,
      isCameraOff: nextCameraOff,
    });
  };

  // Combine yourself + everyone else connected in the room
  const participants = [
    {
      id: "me",
      name: `${myName} (You)`,
      isMuted,
      isCameraOff,
      isScreenSharing,
      stream: null as MediaStream | null,
    },
    ...remoteParticipants.map((person) => ({
      id: person.socketId,
      name: person.displayName,
      isMuted: person.isMuted,
      isCameraOff: person.isCameraOff,
      isScreenSharing: false,
      stream: remoteStreams[person.socketId] || null,
    })),
  ];

  // Copy invite link for this room
  const handleCopyInvite = async () => {
    const inviteUrl = `${window.location.origin}/room/${roomCode}/lobby`;
    await navigator.clipboard.writeText(inviteUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Send a live message to everyone in this room via Socket.IO
  const handleSendMessage = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const text = chatInput.trim();
    if (!text || !roomCode || !socketRef.current) return;

    socketRef.current.emit("send-message", {
      roomCode,
      senderId: userIdRef.current,
      sender: myName,
      text,
    });

    setChatInput("");
  };

  // Leave the room and return to dashboard
  const handleLeave = () => {
    peerConnectionsRef.current.forEach((pc) => pc.close());
    peerConnectionsRef.current.clear();
    localStreamRef.current?.getTracks().forEach((track) => track.stop());
    socketRef.current?.emit("leave-room");
    socketRef.current?.disconnect();
    navigate("/dashboard");
  };

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-[var(--cozy-bg)] text-[var(--cozy-text)]">
      {/* 1. Top Header Bar */}
      <header className="shrink-0 border-b border-[var(--cozy-border)]/70 bg-[var(--cozy-bg)] px-4 py-3 sm:px-6">
        <div className="flex items-center justify-between gap-4">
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

          <div className="hidden items-center gap-2 text-xs text-[var(--cozy-text-muted)] md:flex">
            <span
              className={`h-2 w-2 rounded-full ${
                isConnected ? "bg-[var(--cozy-sage)]" : "bg-[var(--cozy-amber)]"
              }`}
            />
            {isConnected ? "Connected" : "Connecting..."}
          </div>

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

      {/* 2. Video Grid Area */}
      <main className="relative flex-1 overflow-y-auto p-3 sm:p-5">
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
                  <RemoteVideo
                    stream={person.stream}
                    hidden={!showRemoteVideo}
                  />
                )}

                {/* Fallback when camera is off, blocked, or still connecting */}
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

                {person.isScreenSharing && (
                  <div className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-[var(--cozy-accent)] px-3 py-1 text-xs font-medium text-white">
                    <MonitorUp className="h-3.5 w-3.5" />
                    Sharing screen
                  </div>
                )}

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

        {/* 3. Message Toast Popup (when chat is closed) */}
        {!isChatOpen && toastMessage && (
          <button
            type="button"
            onClick={() => setIsChatOpen(true)}
            className="cozy-shadow-lg fixed bottom-24 right-4 z-30 flex max-w-xs cursor-pointer items-center gap-3 rounded-2xl border border-[var(--cozy-border)] bg-[var(--cozy-surface)] px-4 py-3 text-left transition-colors hover:bg-[var(--cozy-surface-hover)] sm:right-6"
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--cozy-accent)] text-sm font-semibold text-white">
              {getInitials(toastMessage.sender)}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-[var(--cozy-text)]">
                {toastMessage.sender}
              </p>
              <p className="truncate text-xs text-[var(--cozy-text-muted)]">
                {toastMessage.text}
              </p>
            </div>
          </button>
        )}

        {/* 4. Collapsible Room Chat Popup */}
        {isChatOpen && (
          <aside
            aria-label="Room chat"
            className="cozy-shadow-lg fixed bottom-24 right-3 z-30 flex h-[400px] w-[calc(100%-1.5rem)] max-w-sm flex-col overflow-hidden rounded-3xl border border-[var(--cozy-border)] bg-[var(--cozy-surface)] sm:right-6"
          >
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
                    {participants.length === 1
                      ? "1 person in room"
                      : `${participants.length} people in room`}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsChatOpen(false)}
                aria-label="Minimize chat"
                className="cursor-pointer rounded-full p-1.5 text-[var(--cozy-text-muted)] transition-colors hover:bg-[var(--cozy-surface-hover)] hover:text-[var(--cozy-text)]"
              >
                <Minus className="h-4 w-4" />
              </button>
            </div>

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
                    Drop commentary, reactions, or links while you watch
                    together.
                  </p>
                </div>
              ) : (
                messages.map((msg, index) => {
                  const isMine = msg.senderId === userIdRef.current;
                  const prevMsg = messages[index - 1];
                  const showHeader =
                    !prevMsg || prevMsg.senderId !== msg.senderId;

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

            <form
              onSubmit={handleSendMessage}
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
        )}
      </main>

      {/* 5. Bottom Control Bar */}
      <footer className="shrink-0 border-t border-[var(--cozy-border)]/70 bg-[var(--cozy-bg)] px-4 py-3.5 sm:px-6">
        <div className="flex items-center justify-between gap-3">
          <p className="hidden tabular-nums text-xs text-[var(--cozy-text-muted)] md:block">
            {roomCode}
          </p>

          <div className="mx-auto flex items-center gap-2.5 sm:gap-3">
            <button
              type="button"
              onClick={handleToggleMute}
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
              onClick={handleToggleCamera}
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
              onClick={() => setIsScreenSharing((prev) => !prev)}
              aria-label={
                isScreenSharing ? "Stop screen share" : "Share screen"
              }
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
              onClick={handleLeave}
              className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-full bg-[var(--cozy-coral)] px-5 text-sm font-semibold text-white transition-opacity hover:opacity-90"
            >
              <PhoneOff className="h-4 w-4" />
              <span className="hidden sm:inline">Leave</span>
            </button>
          </div>

          <button
            type="button"
            onClick={handleToggleChat}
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
    </div>
  );
};

export default RoomPage;
