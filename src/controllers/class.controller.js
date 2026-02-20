const classService = require("../services/class.service");
const { sendSuccess } = require("../utils/response");

const createClass = async (req, res, next) => {
    try {
        const newClass = await classService.createClass(req.body, req.user.userId);
        sendSuccess(res, newClass, 201);
    } catch (error) {
        next(error);
    }
};

const addStudent = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { studentId } = req.body;
        const updatedClass = await classService.addStudent(id, studentId, req.user.userId);
        sendSuccess(res, updatedClass);
    } catch (error) {
        next(error);
    }
};

const getClass = async (req, res, next) => {
    try {
        const { id } = req.params;
        const classData = await classService.getClassDetails(id, req.user.userId, req.user.role);
        sendSuccess(res, classData);
    } catch (error) {
        next(error);
    }
};

const getAllStudents = async (req, res, next) => {
    try {
        const students = await classService.getAllStudents();
        sendSuccess(res, students);
    } catch (error) {
        next(error);
    }
};

module.exports = {
    createClass,
    addStudent,
    getClass,
    getAllStudents,
};
