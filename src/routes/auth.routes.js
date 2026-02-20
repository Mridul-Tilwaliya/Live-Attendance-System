const express = require("express");
const authController = require("../controllers/auth.controller");
const validate = require("../middlewares/validate");
const auth = require("../middlewares/auth");
const { signupSchema, loginSchema } = require("../schemas/auth.schema");

const router = express.Router();

router.post("/signup", validate(signupSchema), authController.signup);
router.post("/login", validate(loginSchema), authController.login);
router.get("/me", auth, authController.getMe);

module.exports = router;
