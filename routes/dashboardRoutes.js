import express from "express";
import {
  getAdminDashboard,
  getMemberDashboard,
} from "../controllers/dashboardController.js";
import authMiddleware from "../middleware/authMiddleware.js";
import roleMiddleware from "../middleware/roleMiddleware.js";

const router = express.Router();

router.use(authMiddleware);

router.get("/admin", roleMiddleware("admin"), getAdminDashboard);
router.get("/member", roleMiddleware("member", "admin"), getMemberDashboard);

export default router;
