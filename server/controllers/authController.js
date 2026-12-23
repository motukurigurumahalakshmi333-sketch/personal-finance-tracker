import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { validationResult } from "express-validator";
import User from "../models/User.js";
import { isLocalDB } from "../config/db.js";
import { localStore } from "../config/localStore.js";

const makeToken = (userId) => jwt.sign(
  { userId },
  process.env.JWT_SECRET,
  { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
);

export async function register(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ message: errors.array()[0].msg });
    const { name, email, password } = req.body;
    const normalizedEmail = email.toLowerCase().trim();

    if (isLocalDB()) {
      if (localStore.users.findByEmail(normalizedEmail)) {
        return res.status(409).json({ message: "An account with this email already exists." });
      }
      const hashed = await bcrypt.hash(password, 12);
      const user = localStore.users.create({ name: name.trim(), email: normalizedEmail, password: hashed });
      return res.status(201).json({
        token: makeToken(user._id),
        user: { id: user._id, name: user.name, email: user.email }
      });
    }

    if (await User.findOne({ email: normalizedEmail })) {
      return res.status(409).json({ message: "An account with this email already exists." });
    }
    const hashed = await bcrypt.hash(password, 12);
    const user = await User.create({ name: name.trim(), email: normalizedEmail, password: hashed });
    return res.status(201).json({
      token: makeToken(user._id),
      user: { id: user._id, name: user.name, email: user.email }
    });
  } catch (error) { next(error); }
}

export async function login(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ message: errors.array()[0].msg });
    const { email, password } = req.body;
    const normalizedEmail = email.toLowerCase().trim();

    const user = isLocalDB()
      ? localStore.users.findByEmail(normalizedEmail)
      : await User.findOne({ email: normalizedEmail }).select("+password");

    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ message: "Email or password is incorrect." });
    }
    return res.json({
      token: makeToken(user._id),
      user: { id: user._id, name: user.name, email: user.email }
    });
  } catch (error) { next(error); }
}

export async function me(req, res, next) {
  try {
    const user = isLocalDB()
      ? localStore.users.findById(req.userId)
      : await User.findById(req.userId).select("name email");
    if (!user) return res.status(404).json({ message: "User not found." });
    res.json({ user: { id: user._id, name: user.name, email: user.email } });
  } catch (error) { next(error); }
}
