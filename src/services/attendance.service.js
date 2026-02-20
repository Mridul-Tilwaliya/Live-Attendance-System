const attendanceRepository = require("../repositories/attendance.repository");
const classRepository = require("../repositories/class.repository");
const ActiveSessionManager = require("../utils/ActiveSessionManager");
const ApiError = require("../utils/ApiError");

const activeSessionManager = ActiveSessionManager.getInstance();

const startSession = async (classId, teacherId) => {
    const classData = await classRepository.findClassById(classId);
    if (!classData) {
        throw new ApiError(404, "Class not found");
    }

    if (classData.teacherId._id.toString() !== teacherId) {
        throw new ApiError(403, "You are not the teacher of this class");
    }

    const existingSession = activeSessionManager.getSession();
    if (existingSession && existingSession.classId === classId) {
        return existingSession; // Already running
    }
    
    // If another session is running, maybe we should stop it? 
    // Or just overwrite? For simplicity, we overwrite or restart.
    // The plan says "reject if already active" in comments but let's see.
    // The ActiveSessionManager implementation overwrites.
    
    return activeSessionManager.start(classId);
};

const getStudentAttendance = async (classId, studentId) => {
    // Check if class exists and student enrolled
    const isEnrolled = await classRepository.isStudentEnrolled(classId, studentId);
    if (!isEnrolled) {
        throw new ApiError(403, "Not enrolled in this class");
    }

    return await attendanceRepository.findAttendance(classId, studentId);
};

const persistSessionAttendance = async (classId, attendanceMap) => {
    const classData = await classRepository.findClassById(classId);
    if (!classData) return;

    const studentIds = classData.studentIds.map(s => s._id.toString());
    const records = [];

    for (const studentId of studentIds) {
        const status = attendanceMap[studentId] || "absent";
        records.push({
            classId,
            studentId,
            status
        });
    }

    await attendanceRepository.bulkCreateAttendance(records);
};

module.exports = {
    startSession,
    getStudentAttendance,
    persistSessionAttendance
};
