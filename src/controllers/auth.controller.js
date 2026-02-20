const authService = require("../services/auth.service");
const { sendSuccess } = require("../utils/response");

const signup = async (req, res, next) => {
    try {
        const user = await authService.signup(req.body);
        sendSuccess(res, user, 201);
    } catch (error) {
        next(error);
    }
};

const login = async (req, res, next) => {
    try {
        const { email, password } = req.body;
        const result = await authService.login(email, password);
        sendSuccess(res, result);
    } catch (error) {
        next(error);
    }
};

const getMe = async (req, res, next) => {
    try {
        const user = await authService.getUserProfile(req.user.userId);
        sendSuccess(res, user);
    } catch (error) {
        next(error);
    }
};

module.exports = {
    signup,
    login,
    getMe,
};
