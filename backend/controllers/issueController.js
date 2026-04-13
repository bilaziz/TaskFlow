import Issue from "../models/Issue.js";
import Project from "../models/Project.js";
import User from "../models/User.js";
import mongoose from "mongoose";

const isObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

const getIssues = async (req, res, next) => {
  try {
    const { status, priority, assignedTo, project, search } = req.query;
    const query = {};
    if (status) query.status = status;
    if (priority) query.priority = priority;
    if (assignedTo && isObjectId(assignedTo)) query.assignedTo = assignedTo;
    if (project && isObjectId(project)) query.project = project;
    if (search) query.title = { $regex: search, $options: "i" };
    if (req.user.role === "member") query.assignedTo = req.user._id;

    const issues = await Issue.find(query)
      .populate("project", "title status")
      .populate("assignedTo", "name email role");
    res.json(issues);
  } catch (error) {
    next(error);
  }
};

const getMyIssues = async (req, res, next) => {
  try {
    const issues = await Issue.find({ assignedTo: req.user._id })
      .populate("project", "title")
      .populate("assignedTo", "name email");
    res.json(issues);
  } catch (error) {
    next(error);
  }
};

const createIssue = async (req, res, next) => {
  try {
    const { title, description, project, assignedTo, priority, dueDate, status } = req.body;
    if (!title || !description || !project || !assignedTo || !dueDate) {
      throw new Error("Missing required fields");
    }
    const [p, u] = await Promise.all([Project.findById(project), User.findById(assignedTo)]);
    if (!p || !u) throw new Error("Invalid project or assigned user");
    const issue = await Issue.create({ title, description, project, assignedTo, priority, dueDate, status });
    res.status(201).json(issue);
  } catch (error) {
    res.status(res.statusCode === 200 ? 400 : res.statusCode);
    next(error);
  }
};

const updateIssue = async (req, res, next) => {
  try {
    if (!isObjectId(req.params.id)) return res.status(400).json({ message: "Invalid issue id" });
    const issue = await Issue.findById(req.params.id);
    if (!issue) return res.status(404).json({ message: "Issue not found" });

    const statusChanged = typeof req.body.status !== "undefined" && req.body.status !== issue.status;
    const assigned = issue.assignedTo.toString() === req.user._id.toString();
    if (statusChanged && !assigned) {
      return res.status(403).json({ message: "Only assigned user can update status" });
    }
    if (req.user.role === "member" && !assigned) {
      return res.status(403).json({ message: "Members can only edit their assigned issues" });
    }

    Object.assign(issue, req.body);
    await issue.save();
    res.json(issue);
  } catch (error) {
    next(error);
  }
};

const deleteIssue = async (req, res, next) => {
  try {
    if (!isObjectId(req.params.id)) return res.status(400).json({ message: "Invalid issue id" });
    const issue = await Issue.findByIdAndDelete(req.params.id);
    if (!issue) return res.status(404).json({ message: "Issue not found" });
    res.json({ message: "Issue deleted" });
  } catch (error) {
    next(error);
  }
};

export { getIssues, getMyIssues, createIssue, updateIssue, deleteIssue };
