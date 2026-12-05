import type { Participant } from "../types/room.type";

export const getActiveParticipant = (
  participants: Participant[],
): Participant[] => {
  return participants.filter((participant) => {
    participant.status === "ADMITTED" || participant.status === "CONNECTED";
  });
};

export const isHost = (participant: Participant) => {
  return participant.role === "HOST";
};

export const getRoomStatusLabel = (status: string): string => {
  switch (status) {
    case "CREATED":
      return "Waiting for host";
    case "ACTIVE":
      return "Live Meeting";
    case "ENDED":
      return "Meeting ended";
    default:
      return "Unknows Status";
  }
};
