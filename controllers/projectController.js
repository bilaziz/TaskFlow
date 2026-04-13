import mongoose from "mongoose";
import Project from "../models/Project.js";
import User from "../models/User.js";

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

const getProjects = async (req, res, next) => {
  try {
    const query = req.user.role === "admin" ? {} : { members: req.user._id };
    const projects = await Project.find(query).populate(
      "members",
      "name email role"
    );
    res.status(200).json(projects);
  } catch (error) {
    next(error);
  }
};

const createProject = async (req, res, next) => {
  try {
    const { title, description, startDate, endDate, status, members = [] } =
      req.body;

    if (!title || !description || !startDate || !endDate) {
      res.status(400);
      throw new Error("title, description, startDate, endDate are required");
    }

    if (!Array.isArray(members)) {
      res.status(400);
      throw new Error("members must be an array of user IDs");
    }

    const validMembers = members.filter((id) => isValidObjectId(id));
    if (validMembers.length !== members.length) {
      res.status(400);
      throw new Error("One or more member IDs are invalid");
    }

    const memberCount = await User.countDocuments({ _id: { $in: validMembers } });
    if (memberCount !== validMembers.length) {
      res.status(400);
      throw new Error("One or more members do not exist");
    }

    const project = await Project.create({
      title,
      description,
      startDate,
      endDate,
      status,
      members: validMembers,
    });

    const populatedProject = await Project.findById(project._id).populate(
      "members",
      "name email role"
    );
    res.status(201).json(populatedProject);
  } catch (error) {
    next(error);
  }
};

const updateProject = async (req, res, next) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    if (updates.members && !Array.isArray(updates.members)) {
      res.status(400);
      throw new Error("members must be an array");
    }

    const project = await Project.findById(id);
    if (!project) {
      res.status(404);
      throw new Error("Project not found");
    }

    Object.assign(project, updates);
    await project.save();

    const populatedProject = await Project.findById(project._id).populate(
      "members",
      "name email role"
    );

    res.status(200).json(populatedProject);
  } catch (error) {
    next(error);
  }
};

const deleteProject = async (req, res, next) => {
  try {
    const { id } = req.params;
    const project = await Project.findByIdAndDelete(id);

    if (!project) {
      res.status(404);
      throw new Error("Project not found");
    }

    res.status(200).json({ message: "Project deleted successfully" });
  } catch (error) {
    next(error);
  }
};

const assignMembers = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { memberIds } = req.body;

    if (!Array.isArray(memberIds)) {
      res.status(400);
      throw new Error("memberIds must be an array");
    }

    const validMembers = memberIds.filter((memberId) => isValidObjectId(memberId));
    if (validMembers.length !== memberIds.length) {
      res.status(400);
      throw new Error("One or more member IDs are invalid");
    }

    const memberCount = await User.countDocuments({ _id: { $in: validMembers } });
    if (memberCount !== validMembers.length) {
      res.status(400);
      throw new Error("One or more members do not exist");
    }

    const project = await Project.findByIdAndUpdate(
      id,
      { members: validMembers },
      { new: true, runValidators: true }
    ).populate("members", "name email role");

    if (!project) {
      res.status(404);
      throw new Error("Project not found");
    }

    res.status(200).json(project);
  } catch (error) {
    next(error);
  }
};

export { getProjects, createProject, updateProject, deleteProject, assignMembers };
