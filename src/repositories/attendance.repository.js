const Attendance = require("../models/Attendance");

const createAttendance = async (attendanceData) => {
    return await Attendance.create(attendanceData);
};

const findAttendance = async (classId, studentId) => {
    return await Attendance.find({ classId, studentId });
};

const findAttendanceByClass = async (classId) => {
    return await Attendance.find({ classId }).populate("studentId", "name email");
};

const bulkCreateAttendance = async (attendanceRecords) => {
    return await Attendance.insertMany(attendanceRecords);
};

module.exports = {
    createAttendance,
    findAttendance,
    findAttendanceByClass,
    bulkCreateAttendance,
};
