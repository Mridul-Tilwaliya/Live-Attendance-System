const { z } = require("zod");

const startAttendanceSchema = z.object({
    body: z.object({
        classId: z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid class ID"),
    }),
});

const getMyAttendanceSchema = z.object({
    params: z.object({
        id: z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid class ID"),
    }),
});

module.exports = {
    startAttendanceSchema,
    getMyAttendanceSchema,
};
