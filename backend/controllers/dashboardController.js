import Issue from "../models/Issue.js";
import Project from "../models/Project.js";

const adminDashboard = async (req, res, next) => {
  try {
    const now = new Date();
    const [totalProjects, totalIssues, pendingIssues, completedIssues, overdueIssues] = await Promise.all([
      Project.countDocuments(),
      Issue.countDocuments(),
      Issue.countDocuments({ status: "pending" }),
      Issue.countDocuments({ status: "done" }),
      Issue.countDocuments({ dueDate: { $lt: now }, status: { $ne: "done" } }),
    ]);
    res.json({ totalProjects, totalIssues, pendingIssues, completedIssues, overdueIssues });
  } catch (error) {
    next(error);
  }
};

const memberDashboard = async (req, res, next) => {
  try {
    const [assignedIssues, inProgress, completed] = await Promise.all([
      Issue.countDocuments({ assignedTo: req.user._id }),
      Issue.countDocuments({ assignedTo: req.user._id, status: "in-progress" }),
      Issue.countDocuments({ assignedTo: req.user._id, status: "done" }),
    ]);
    res.json({ assignedIssues, inProgress, completed });
  } catch (error) {
    next(error);
  }
};

export { adminDashboard, memberDashboard };
