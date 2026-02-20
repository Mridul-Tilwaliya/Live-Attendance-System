const ApiError = require("../utils/ApiError");

const roleCheck = (roles) => {
    return (req, res, next) => {
        if (!req.user || !roles.includes(req.user.role)) {
            return next(new ApiError(403, "Access denied: insufficient permissions"));
        }
        next();
    };
};

module.exports = roleCheck;
