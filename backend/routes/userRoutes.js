import express from "express";
import { getUsers } from "../controllers/userController.js";
import authMiddleware from "../middleware/authMiddleware.js";
import roleMiddleware from "../middleware/roleMiddleware.js";

const router = express.Router();
router.get("/", authMiddleware, roleMiddleware("admin"), getUsers);

export default router;
