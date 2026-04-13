import express from "express";
import {
  assignMembers,
  createProject,
  deleteProject,
  getProjects,
  updateProject,
} from "../controllers/projectController.js";
import authMiddleware from "../middleware/authMiddleware.js";
import roleMiddleware from "../middleware/roleMiddleware.js";

const router = express.Router();

router.use(authMiddleware);

router.get("/", getProjects);
router.post("/", roleMiddleware("admin"), createProject);
router.put("/:id", roleMiddleware("admin"), updateProject);
router.delete("/:id", roleMiddleware("admin"), deleteProject);
router.put("/:id/assign-members", roleMiddleware("admin"), assignMembers);

export default router;
