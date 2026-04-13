import express from "express";
import {
  createIssue,
  deleteIssue,
  getIssues,
  getMyAssignedIssues,
  updateIssue,
} from "../controllers/issueController.js";
import authMiddleware from "../middleware/authMiddleware.js";
import roleMiddleware from "../middleware/roleMiddleware.js";

const router = express.Router();

router.use(authMiddleware);

router.get("/", getIssues);
router.get("/my", getMyAssignedIssues);
router.post("/", roleMiddleware("admin"), createIssue);
router.put("/:id", updateIssue);
router.delete("/:id", roleMiddleware("admin"), deleteIssue);

export default router;
