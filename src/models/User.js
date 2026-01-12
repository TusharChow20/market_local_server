const bcrypt = require("bcryptjs");
const { getDB } = require("../config/database");
const { ObjectId } = require("mongodb");

class User {
  static getCollection() {
    const db = getDB();
    return db.collection("users");
  }

  // Create a new user
  static async create(userData) {
    const { name, email, password, role = "user" } = userData;

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newUser = {
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
      role,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const collection = this.getCollection();
    const result = await collection.insertOne(newUser);

    // Return user without password
    const { password: _, ...userWithoutPassword } = newUser;
    return {
      _id: result.insertedId,
      ...userWithoutPassword,
    };
  }

  // Find user by email
  static async findByEmail(email) {
    const collection = this.getCollection();
    return await collection.findOne({ email: email.toLowerCase() });
  }

  // Find user by ID
  static async findById(userId) {
    const collection = this.getCollection();
    return await collection.findOne({ _id: new ObjectId(userId) });
  }

  // Compare password
  static async comparePassword(candidatePassword, hashedPassword) {
    return await bcrypt.compare(candidatePassword, hashedPassword);
  }

  // Update user
  static async updateById(userId, updateData) {
    const collection = this.getCollection();
    const result = await collection.findOneAndUpdate(
      { _id: new ObjectId(userId) },
      {
        $set: {
          ...updateData,
          updatedAt: new Date(),
        },
      },
      { returnDocument: "after" }
    );
    return result.value;
  }

  // Get all users
  static async findAll() {
    const collection = this.getCollection();
    return await collection.find({}).project({ password: 0 }).toArray();
  }

  // Delete user
  static async deleteById(userId) {
    const collection = this.getCollection();
    return await collection.deleteOne({ _id: new ObjectId(userId) });
  }

  // Create unique index on email
  static async createIndexes() {
    const collection = this.getCollection();
    await collection.createIndex({ email: 1 }, { unique: true });
    console.log("User indexes created");
  }
}

module.exports = User;
