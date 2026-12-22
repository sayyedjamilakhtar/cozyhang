import { Router } from "express";
import {
  createRoom,
  deleteRoom,
  getMyRooms,
} from "../controllers/room.controller.ts";
import { verifyJWT } from "../middlewares/auth.middleware.ts";

const router = Router();

// All room routes require a logged-in user
router.use(verifyJWT);

router.route("/").get(getMyRooms).post(createRoom);
router.route("/:roomCode").delete(deleteRoom);

export default router;
