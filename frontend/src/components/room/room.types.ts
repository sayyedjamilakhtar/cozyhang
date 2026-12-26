export type RoomLocationState = {
  displayName?: string;
  isMuted?: boolean;
  isCameraOff?: boolean;
  isHost?: boolean;
};

export type RemoteParticipant = {
  socketId: string;
  userId: string;
  displayName: string;
  isMuted: boolean;
  isCameraOff: boolean;
};

export type RoomParticipantView = {
  id: string;
  name: string;
  isMuted: boolean;
  isCameraOff: boolean;
  isScreenSharing: boolean;
  stream: MediaStream | null;
};

export type ChatMessage = {
  id: string;
  senderId?: string;
  sender: string;
  text: string;
  time: string;
};

// Get up to 2 uppercase initials for the toast avatar (e.g. "Maya Lin" -> "ML")
export const getInitials = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("") || "?";
