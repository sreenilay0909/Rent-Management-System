import { Router } from "express";
import { getDatabase } from "../db.js";
import { ObjectId } from "mongodb";

const router = Router();

// Login or Create User
router.post("/login", async (req, res, next) => {
  try {
    const { name } = req.body;

    if (!name || typeof name !== "string" || name.trim().length === 0) {
      return res.status(400).json({ error: "Name is required" });
    }

    const db = getDatabase();
    const usersCollection = db.collection("users");

    // Check if user exists
    let user = await usersCollection.findOne({ name: name.trim() });

    if (user) {
      // User exists - login
      return res.json({
        id: user._id.toString(),
        name: user.name,
        createdAt: user.createdAt,
        isNewUser: false
      });
    }

    // User doesn't exist - create new account
    const newUser = {
      name: name.trim(),
      createdAt: new Date().toISOString()
    };

    const result = await usersCollection.insertOne(newUser);

    return res.status(201).json({
      id: result.insertedId.toString(),
      name: newUser.name,
      createdAt: newUser.createdAt,
      isNewUser: true
    });
  } catch (error) {
    next(error);
  }
});

// Get User by ID
router.get("/:id", async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!ObjectId.isValid(id)) {
      return res.status(400).json({ error: "Invalid user ID" });
    }

    const db = getDatabase();
    const usersCollection = db.collection("users");

    const user = await usersCollection.findOne({ _id: new ObjectId(id) });

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    return res.json({
      id: user._id.toString(),
      name: user.name,
      createdAt: user.createdAt
    });
  } catch (error) {
    next(error);
  }
});

export default router;
