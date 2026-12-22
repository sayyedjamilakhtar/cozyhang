import mongoose, { Schema } from "mongoose";

// Matches Participant in frontend/src/types/room.type.ts
const participantSchema = new Schema(
  {
    id: {
      type: String,
      required: true,
    },
    displayName: {
      type: String,
      required: true,
      trim: true,
    },
    role: {
      type: String,
      enum: ["HOST", "GUEST"],
      default: "GUEST",
      required: true,
    },
    status: {
      type: String,
      enum: [
        "WAITING",
        "ADMITTED",
        "CONNECTED",
        "RECONNECTING",
        "DISCONNECTED",
        "REJECTED",
        "LEFT",
        "REMOVED",
      ],
      default: "WAITING",
      required: true,
    },
    isMuted: {
      type: Boolean,
      default: false,
    },
    isCameraOff: {
      type: Boolean,
      default: false,
    },
    isScreenShared: {
      type: Boolean,
      default: false,
    },
    joinedAt: {
      type: Date,
    },
  },
  { _id: false }
);

// Matches HangoutRoom in frontend/src/types/room.type.ts
const roomSchema = new Schema(
  {
    roomCode: {
      type: String,
      required: [true, "Room code is required"],
      trim: true,
      uppercase: true,
      unique: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, "Room title is required"],
      trim: true,
    },
    hostId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Host ID is required"],
    },
    status: {
      type: String,
      enum: ["CREATED", "ACTIVE", "ENDED"],
      default: "CREATED",
    },
    participants: {
      type: [participantSchema],
      default: [],
    },
  },
  {
    timestamps: true, // automatically adds createdAt and updatedAt
  }
);

export const Room = mongoose.model("Room", roomSchema);
export default Room;
