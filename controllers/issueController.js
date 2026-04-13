import mongoose from "mongoose";
import Issue from "../models/Issue.js";
import Project from "../models/Project.js";
import User from "../models/User.js";

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

const getIssues = async (req, res, next) => {
  try {
    const { status, priority, assignedTo, project, search } = req.query;
    const query = {};

    if (req.user.role !== "admin") {
      query.assignedTo = req.user._id;
    }

    if (status) query.status = status;
    if (priority) query.priority = priority;
    if (assignedTo && isValidObjectId(assignedTo)) query.assignedTo = assignedTo;
    if (project && isValidObjectId(project)) query.project = project;
    if (search) query.title = { $regex: search, $options: "i" };

    const issues = await Issue.find(query)
      .populate("project", "title status")
      .populate("assignedTo", "name email role")
      .populate("comments.user", "name email");

    res.status(200).json(issues);
  } catch (error) {
    next(error);
  }
};

const getMyAssignedIssues = async (req, res, next) => {
  try {
    const issues = await Issue.find({ assignedTo: req.user._id })
      .populate("project", "title status")
      .populate("assignedTo", "name email role")
      .populate("comments.user", "name email");
    res.status(200).json(issues);
  } catch (error) {
    next(error);
  }
};

const createIssue = async (req, res, next) => {
  try {
    const { title, description, project, assignedTo, priority, dueDate, status } =
      req.body;

    if (!title || !description || !project || !assignedTo || !dueDate) {
      res.status(400);
      throw new Error(
        "title, description, project, assignedTo, dueDate are required"
      );
    }

    if (!isValidObjectId(project) || !isValidObjectId(assignedTo)) {
      res.status(400);
      throw new Error("Invalid project or assignedTo ID");
    }

    const [existingProject, existingUser] = await Promise.all([
      Project.findById(project),
      User.findById(assignedTo),
    ]);

    if (!existingProject) {
      res.status(404);
      throw new Error("Project not found");
    }

    if (!existingUser) {
      res.status(404);
      throw new Error("Assigned user not found");
    }

    const issue = await Issue.create({
      title,
      description,
      project,
      assignedTo,
      priority,
      dueDate,
      status,
    });

    const populatedIssue = await Issue.findById(issue._id)
      .populate("project", "title status")
      .populate("assignedTo", "name email role");

    res.status(201).json(populatedIssue);
  } catch (error) {
    next(error);
  }
};

const updateIssue = async (req, res, next) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    const issue = await Issue.findById(id);
    if (!issue) {
      res.status(404);
      throw new Error("Issue not found");
    }

    const statusChanged =
      typeof updates.status !== "undefined" && updates.status !== issue.status;
    const isAssignedUser = issue.assignedTo.toString() === req.user._id.toString();

    if (statusChanged && !isAssignedUser) {
      res.status(403);
      throw new Error("Only the assigned user can update issue status");
    }

    if (updates.assignedTo && !isValidObjectId(updates.assignedTo)) {
      res.status(400);
      throw new Error("Invalid assignedTo ID");
    }

    if (updates.project && !isValidObjectId(updates.project)) {
      res.status(400);
      throw new Error("Invalid project ID");
    }

    Object.assign(issue, updates);
    await issue.save();

    const populatedIssue = await Issue.findById(issue._id)
      .populate("project", "title status")
      .populate("assignedTo", "name email role")
      .populate("comments.user", "name email");

    res.status(200).json(populatedIssue);
  } catch (error) {
    next(error);
  }
};

const deleteIssue = async (req, res, next) => {
  try {
    const { id } = req.params;
    const issue = await Issue.findByIdAndDelete(id);

    if (!issue) {
      res.status(404);
      throw new Error("Issue not found");
    }

    res.status(200).json({ message: "Issue deleted successfully" });
  } catch (error) {
    next(error);
  }
};

export { getIssues, getMyAssignedIssues, createIssue, updateIssue, deleteIssue };
