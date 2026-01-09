const { getDB } = require("../config/database");

exports.getAllUsers = async (req, res, next) => {
  try {
    const db = getDB();
    const users = await db
      .collection("users")
      .find({})
      .project({ password: 0 }) // Exclude password
      .toArray();

    res.status(200).json({
      success: true,
      count: users.length,
      data: users,
    });
  } catch (error) {
    next(error);
  }
};
