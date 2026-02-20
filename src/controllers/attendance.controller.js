const attendanceService = require("../services/attendance.service");
const { sendSuccess } = require("../utils/response");

const startSession = async (req, res, next) => {
    try {
        const { classId } = req.body;
        const session = await attendanceService.startSession(classId, req.user.userId);
        sendSuccess(res, session);
    } catch (error) {
        next(error);
    }
};

const getMyAttendance = async (req, res, next) => {
    try {
        const { id } = req.params; // classId
        const attendance = await attendanceService.getStudentAttendance(id, req.user.userId);
        sendSuccess(res, attendance);
    } catch (error) {
        next(error);
    }
};

module.exports = {
    startSession,
    getMyAttendance,
};
