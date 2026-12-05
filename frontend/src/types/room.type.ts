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

  isScreenSharing: boolean;

  joinedAt?: Date;
}
