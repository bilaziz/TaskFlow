import Project from "../models/Project.js";
import User from "../models/User.js";
import mongoose from "mongoose";

const isObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

const getProjects = async (req, res, next) => {
  try {
    const query = req.user.role === "admin" ? {} : { members: req.user._id };
    const projects = await Project.find(query).populate("members", "name email role");
    res.json(projects);
  } catch (error) {
    next(error);
  }
};

const createProject = async (req, res, next) => {
  try {
    const { title, description, startDate, endDate, status, members = [] } = req.body;
    if (!title || !description || !startDate || !endDate) throw new Error("Missing required fields");
    const users = await User.countDocuments({ _id: { $in: members } });
    if (users !== members.length) throw new Error("Some members are invalid");
    const project = await Project.create({ title, description, startDate, endDate, status, members });
    res.status(201).json(project);
  } catch (error) {
    res.status(res.statusCode === 200 ? 400 : res.statusCode);
    next(error);
  }
};

const updateProject = async (req, res, next) => {
  try {
    if (!isObjectId(req.params.id)) return res.status(400).json({ message: "Invalid project id" });
    const project = await Project.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    }).populate("members", "name email role");
    if (!project) return res.status(404).json({ message: "Project not found" });
    res.json(project);
  } catch (error) {
    next(error);
  }
};

const deleteProject = async (req, res, next) => {
  try {
    if (!isObjectId(req.params.id)) return res.status(400).json({ message: "Invalid project id" });
    const project = await Project.findByIdAndDelete(req.params.id);
    if (!project) return res.status(404).json({ message: "Project not found" });
    res.json({ message: "Project deleted" });
  } catch (error) {
    next(error);
  }
};

const assignMembers = async (req, res, next) => {
  try {
    if (!isObjectId(req.params.id)) return res.status(400).json({ message: "Invalid project id" });
    const { memberIds } = req.body;
    if (!Array.isArray(memberIds)) throw new Error("memberIds must be an array");
    if (memberIds.some((id) => !isObjectId(id))) {
      return res.status(400).json({ message: "One or more memberIds are invalid" });
    }
    const users = await User.countDocuments({ _id: { $in: memberIds } });
    if (users !== memberIds.length) throw new Error("Some members are invalid");
    const project = await Project.findByIdAndUpdate(
      req.params.id,
      { members: memberIds },
      { new: true, runValidators: true }
    ).populate("members", "name email role");
    if (!project) return res.status(404).json({ message: "Project not found" });
    res.json(project);
  } catch (error) {
    res.status(res.statusCode === 200 ? 400 : res.statusCode);
    next(error);
  }
};

export { getProjects, createProject, updateProject, deleteProject, assignMembers };
