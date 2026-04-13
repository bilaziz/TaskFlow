import express from "express";
import { adminDashboard, memberDashboard } from "../controllers/dashboardController.js";
import authMiddleware from "../middleware/authMiddleware.js";
import roleMiddleware from "../middleware/roleMiddleware.js";

const router = express.Router();
router.use(authMiddleware);

router.get("/admin", roleMiddleware("admin"), adminDashboard);
router.get("/member", roleMiddleware("admin", "member"), memberDashboard);

export default router;
