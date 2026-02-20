const classRepository = require("../repositories/class.repository");
const userRepository = require("../repositories/user.repository");
const ApiError = require("../utils/ApiError");

const createClass = async (classData, teacherId) => {
    return await classRepository.createClass({ ...classData, teacherId });
};

const addStudent = async (classId, studentId, teacherId) => {
    const classData = await classRepository.findClassById(classId);
    if (!classData) {
        throw new ApiError(404, "Class not found");
    }

    if (classData.teacherId._id.toString() !== teacherId) {
        throw new ApiError(403, "You are not the teacher of this class");
    }

    const student = await userRepository.findUserById(studentId);
    if (!student || student.role !== "student") {
        throw new ApiError(400, "Invalid student ID");
    }

    return await classRepository.addStudentToClass(classId, studentId);
};

const getClassDetails = async (classId, userId, userRole) => {
    const classData = await classRepository.findClassById(classId);
    if (!classData) {
        throw new ApiError(404, "Class not found");
    }

    if (userRole === "teacher") {
        if (classData.teacherId._id.toString() !== userId) {
            throw new ApiError(403, "Access denied");
        }
    } else {
        const isEnrolled = classData.studentIds.some(
            (s) => s._id.toString() === userId
        );
        if (!isEnrolled) {
            throw new ApiError(403, "You are not enrolled in this class");
        }
    }

    return classData;
};

const getAllStudents = async () => {
    return await userRepository.findAllStudents();
};

module.exports = {
    createClass,
    addStudent,
    getClassDetails,
    getAllStudents,
};
