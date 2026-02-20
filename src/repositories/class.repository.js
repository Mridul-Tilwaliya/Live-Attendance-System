const Class = require("../models/Class");

const createClass = async (classData) => {
    return await Class.create(classData);
};

const findClassById = async (id) => {
    return await Class.findById(id).populate("teacherId", "name email").populate("studentIds", "name email");
};

const addStudentToClass = async (classId, studentId) => {
    return await Class.findByIdAndUpdate(
        classId,
        { $addToSet: { studentIds: studentId } },
        { new: true }
    ).populate("studentIds", "name email");
};

const isStudentEnrolled = async (classId, studentId) => {
    const classData = await Class.findById(classId);
    if (!classData) return false;
    return classData.studentIds.includes(studentId);
};

const findClassesByTeacher = async (teacherId) => {
    return await Class.find({ teacherId });
};

const findClassesByStudent = async (studentId) => {
    return await Class.find({ studentIds: studentId });
};

module.exports = {
    createClass,
    findClassById,
    addStudentToClass,
    isStudentEnrolled,
    findClassesByTeacher,
    findClassesByStudent,
};
