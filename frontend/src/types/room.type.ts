export type ParticipantRole = "HOST" | "GUEST";

export type ParticipantStatus =
  | "WAITING"
  | "ADMITTED"
  | "CONNECTED"
  | "RECONNECTING"
  | "DISCONNECTED"
  | "REJECTED"
  | "LEFT"
  | "REMOVED";

export type RoomStatus = "CREATED" | "ACTIVE" | "ENDED";

export interface Participant {
  id: string;
  displayName: string;
  role: ParticipantRole;
  status: ParticipantStatus;
  isMuted: boolean;
  isCameraOff: boolean;
  isScreenShared: boolean;
  joinedAt?: Date;
}

export interface HangoutRoom {
  roomId: string;
  roomCode: string;
  title: string;
  hostId: string;
  status: RoomStatus;
  createdAt: Date;
  participants: Participant[];
}
