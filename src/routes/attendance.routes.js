const express = require("express");
const attendanceController = require("../controllers/attendance.controller");
const validate = require("../middlewares/validate");
const auth = require("../middlewares/auth");
const roleCheck = require("../middlewares/roleCheck");
const { startAttendanceSchema, getMyAttendanceSchema } = require("../schemas/attendance.schema");

const router = express.Router();

// Teacher only
router.post("/start", auth, roleCheck(["teacher"]), validate(startAttendanceSchema), attendanceController.startSession);

// Student only
router.get("/:id/my-attendance", auth, roleCheck(["student"]), validate(getMyAttendanceSchema), attendanceController.getMyAttendance);

module.exports = router;
