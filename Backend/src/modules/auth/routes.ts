import { Router } from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { Schema, model } from "mongoose";

const UserSchema = new Schema(
  {
    username: { type: String, required: true, unique: true, index: true },
    passwordHash: { type: String, required: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

const User = model("User", UserSchema);

const credsSchema = z.object({
  username: z.string().min(3).max(32),
  password: z.string().min(6).max(128),
});

const router = Router();

router.post("/register", async (req, res) => {
  const parsed = credsSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid input" });
    return;
  }
  const { username, password } = parsed.data;
  const existing = await User.findOne({ username }).lean();
  if (existing) {
    res.status(409).json({ error: "Username already taken" });
    return;
  }
  const passwordHash = await bcrypt.hash(password, 12);
  const user = await User.create({ username, passwordHash });
  const token = signJwt(user._id.toString());
  res
    .status(201)
    .json({ token, user: { id: user._id, username: user.username } });
});

router.post("/login", async (req, res) => {
  const parsed = credsSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid input" });
    return;
  }
  const { username, password } = parsed.data;
  const user = await User.findOne({ username });
  if (!user) {
    res.status(401).json({ error: "Invalid credentials" });
    return;
  }
  const ok = await bcrypt.compare(password, (user as any).passwordHash);
  if (!ok) {
    res.status(401).json({ error: "Invalid credentials" });
    return;
  }
  const token = signJwt((user as any)._id.toString());
  res.json({
    token,
    user: { id: (user as any)._id, username: (user as any).username },
  });
});

function signJwt(userId: string): string {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error("JWT secret not configured");
  return jwt.sign({ userId }, secret, { algorithm: "HS256", expiresIn: "7d" });
}

export default router;
