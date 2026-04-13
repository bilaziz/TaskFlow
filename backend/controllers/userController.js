import User from "../models/User.js";

const getUsers = async (req, res, next) => {
  try {
    const users = await User.find().select("name email role");
    res.json(users);
  } catch (error) {
    next(error);
  }
};

export { getUsers };
