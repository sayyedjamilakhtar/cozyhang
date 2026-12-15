import type { Participant } from "../types/room.type";

export const getActiveParticipants = (participants: Participant[]): Participant[] => {
  return participants.filter((participant) => participant.status === "ADMITTED" || participant.status === "CONNECTED");
};

export const isHost = (participant: Participant): boolean => { 
    return  participant.role === "HOST";
}

export const getRoomStatusLabel = (string: string): string => {
    switch (string) {
        case "CREATED":
            return "Created";
        case "ACTIVE":
            return "Active";
        case "ENDED":
            return "Ended";
        default:
            return "Unknown Status";
    }
}

export const generateRoomCode = (): string => {
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    let code = "";
  
    for (let i = 0; i < 5; i++) {
      code += chars[Math.floor(Math.random() * chars.length)];
    }
  
    return code;
  };