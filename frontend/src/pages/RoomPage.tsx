import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router";
import { io, type Socket } from "socket.io-client";
import RoomHeader from "../components/room/RoomHeader";
import VideoGrid from "../components/room/VideoGrid";
import ChatToast from "../components/room/ChatToast";
import RoomChat from "../components/room/RoomChat";
import RoomControls from "../components/room/RoomControls";
import type {
  ChatMessage,
  RemoteParticipant,
  RoomLocationState,
  RoomParticipantView,
} from "../components/room/room.types";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000";

// Fallback backup STUN servers if /api/ice-servers is unreachable
const FALLBACK_ICE_SERVERS: RTCConfiguration = {
  iceServers: [
    { urls: "stun:stun.l.google.com:19302" },
    { urls: "stun:stun1.l.google.com:19302" },
    { urls: "stun:stun.cloudflare.com:3478" },
  ],
};

const RoomPage = () => {
  const { roomCode } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  // Read initial choices passed from LobbyPage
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

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [toastMessage, setToastMessage] = useState<ChatMessage | null>(null);

  const isChatOpenRef = useRef(isChatOpen);
  const toastTimerRef = useRef<number | null>(null);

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

  // Start local camera/mic FIRST, fetch ICE servers, then connect Socket.IO + WebRTC
  useEffect(() => {
    if (!roomCode) return;

    let isCancelled = false;
    let socket: Socket | null = null;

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

    const createPeerConnection = (peerSocketId: string) => {
      const existing = peerConnectionsRef.current.get(peerSocketId);
      if (existing) return existing;

      const pc = new RTCPeerConnection(iceConfigRef.current);

      if (localStreamRef.current) {
        localStreamRef.current.getTracks().forEach((track) => {
          pc.addTrack(track, localStreamRef.current!);
        });
      }

      pc.onicecandidate = (event) => {
        if (event.candidate) {
          socket?.emit("webrtc-ice-candidate", {
            to: peerSocketId,
            candidate: event.candidate,
          });
        }
      };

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

      // 2. Fetch STUN + short-lived TURN credentials from protected backend route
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

      // 3. Connect to Socket.IO after local media & ICE config are ready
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

      socket.on(
        "room-participants",
        async (existingUsers: RemoteParticipant[]) => {
          setRemoteParticipants(existingUsers);

          for (const person of existingUsers) {
            const pc = createPeerConnection(person.socketId);
            const offer = await pc.createOffer();
            await pc.setLocalDescription(offer);
            socket?.emit("webrtc-offer", { to: person.socketId, offer });
          }
        }
      );

      socket.on("user-joined", (newUser: RemoteParticipant) => {
        setRemoteParticipants((prev) => {
          if (prev.some((person) => person.socketId === newUser.socketId)) {
            return prev;
          }
          return [...prev, newUser];
        });
      });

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
          socket?.emit("webrtc-answer", { to: from, answer });
        }
      );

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

      socket.on("user-left", ({ socketId }: { socketId: string }) => {
        closePeerConnection(socketId);
        setRemoteParticipants((prev) =>
          prev.filter((person) => person.socketId !== socketId)
        );
      });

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

  const handleSendMessage = (text: string) => {
    if (!roomCode || !socketRef.current) return;

    socketRef.current.emit("send-message", {
      roomCode,
      senderId: userIdRef.current,
      sender: myName,
      text,
    });
  };

  const handleLeave = () => {
    peerConnectionsRef.current.forEach((pc) => pc.close());
    peerConnectionsRef.current.clear();
    localStreamRef.current?.getTracks().forEach((track) => track.stop());
    socketRef.current?.emit("leave-room");
    socketRef.current?.disconnect();
    navigate("/dashboard");
  };

  // Build participant list for the VideoGrid component
  const participants: RoomParticipantView[] = [
    {
      id: "me",
      name: `${myName} (You)`,
      isMuted,
      isCameraOff,
      isScreenSharing,
      stream: null,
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

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-[var(--cozy-bg)] text-[var(--cozy-text)]">
      <RoomHeader roomCode={roomCode} isConnected={isConnected} />

      <main className="relative flex-1 overflow-y-auto p-3 sm:p-5">
        <VideoGrid
          participants={participants}
          localVideoRef={localVideoRef}
          mediaError={mediaError}
        />

        {!isChatOpen && toastMessage && (
          <ChatToast
            message={toastMessage}
            onClick={() => setIsChatOpen(true)}
          />
        )}

        {isChatOpen && (
          <RoomChat
            messages={messages}
            participantCount={participants.length}
            currentUserId={userIdRef.current}
            onSendMessage={handleSendMessage}
            onClose={() => setIsChatOpen(false)}
          />
        )}
      </main>

      <RoomControls
        roomCode={roomCode}
        isMuted={isMuted}
        isCameraOff={isCameraOff}
        isScreenSharing={isScreenSharing}
        isChatOpen={isChatOpen}
        unreadCount={unreadCount}
        onToggleMute={handleToggleMute}
        onToggleCamera={handleToggleCamera}
        onToggleScreenShare={() => setIsScreenSharing((prev) => !prev)}
        onToggleChat={handleToggleChat}
        onLeave={handleLeave}
      />
    </div>
  );
};

export default RoomPage;
