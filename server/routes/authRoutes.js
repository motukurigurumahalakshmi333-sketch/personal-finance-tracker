import { Router } from "express";
import { body } from "express-validator";
import { login, me, register } from "../controllers/authController.js";
import { protect } from "../middleware/auth.js";

const router = Router();
router.post("/register", [
  body("name").trim().isLength({ min: 2, max: 60 }).withMessage("Name must be 2–60 characters."),
  body("email").isEmail().withMessage("Enter a valid email address."),
  body("password").isLength({ min: 8 }).withMessage("Password must contain at least 8 characters.")
], register);
router.post("/login", [
  body("email").isEmail().withMessage("Enter a valid email address."),
  body("password").notEmpty().withMessage("Enter your password.")
], login);
router.get("/me", protect, me);
export default router;
