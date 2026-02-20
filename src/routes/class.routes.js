const express = require("express");
const classController = require("../controllers/class.controller");
const validate = require("../middlewares/validate");
const auth = require("../middlewares/auth");
const roleCheck = require("../middlewares/roleCheck");
const { createClassSchema, addStudentSchema, getClassSchema } = require("../schemas/class.schema");

const router = express.Router();

// Teacher only routes
router.post("/", auth, roleCheck(["teacher"]), validate(createClassSchema), classController.createClass);
router.post("/:id/add-student", auth, roleCheck(["teacher"]), validate(addStudentSchema), classController.addStudent);
router.get("/students", auth, roleCheck(["teacher"]), classController.getAllStudents);

// Teacher and Student routes
router.get("/:id", auth, validate(getClassSchema), classController.getClass);

module.exports = router;
