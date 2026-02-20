const ApiError = require("../utils/ApiError");
const { sendError } = require("../utils/response");

const errorHandler = (err, req, res, next) => {
    let statusCode = 500;
    let message = "Internal Server Error";

    if (err instanceof ApiError) {
        statusCode = err.statusCode;
        message = err.message;
    } else if (err.name === "ValidationError") { // Mongoose validation error
        statusCode = 400;
        message = Object.values(err.errors).map(val => val.message).join(", ");
    } else if (err.code === 11000) { // Mongoose duplicate key error
        statusCode = 400;
        message = "Duplicate field value entered";
    }

    console.error(`[Error] ${statusCode} - ${message}`, err);

    sendError(res, message, statusCode);
};

module.exports = errorHandler;
