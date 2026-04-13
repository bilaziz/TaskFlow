import Issue from "../models/Issue.js";
import Project from "../models/Project.js";

const getAdminDashboard = async (req, res, next) => {
  try {
    const now = new Date();
    const [totalProjects, totalIssues, pendingIssues, completedIssues, overdueIssues] =
      await Promise.all([
        Project.countDocuments(),
        Issue.countDocuments(),
        Issue.countDocuments({ status: "pending" }),
        Issue.countDocuments({ status: "done" }),
        Issue.countDocuments({
          dueDate: { $lt: now },
          status: { $ne: "done" },
        }),
      ]);

    res.status(200).json({
      totalProjects,
      totalIssues,
      pendingIssues,
      completedIssues,
      overdueIssues,
    });
  } catch (error) {
    next(error);
  }
};

const getMemberDashboard = async (req, res, next) => {
  try {
    const now = new Date();
    const inSevenDays = new Date();
    inSevenDays.setDate(now.getDate() + 7);

    const [assignedIssues, inProgress, completed, upcomingDeadlines] =
      await Promise.all([
        Issue.countDocuments({ assignedTo: req.user._id }),
        Issue.countDocuments({
          assignedTo: req.user._id,
          status: "in-progress",
        }),
        Issue.countDocuments({ assignedTo: req.user._id, status: "done" }),
        Issue.find({
          assignedTo: req.user._id,
          dueDate: { $gte: now, $lte: inSevenDays },
          status: { $ne: "done" },
        })
          .select("title dueDate status priority")
          .sort({ dueDate: 1 }),
      ]);

    res.status(200).json({
      assignedIssues,
      inProgress,
      completed,
      upcomingDeadlines,
    });
  } catch (error) {
    next(error);
  }
};

export { getAdminDashboard, getMemberDashboard };
