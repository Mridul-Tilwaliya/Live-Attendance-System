const { z } = require("zod");

const createClassSchema = z.object({
    body: z.object({
        className: z.string().min(1, "Class name is required"),
    }),
});

const addStudentSchema = z.object({
    body: z.object({
        studentId: z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid student ID"),
    }),
    params: z.object({
        id: z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid class ID"),
    }),
});

const getClassSchema = z.object({
    params: z.object({
        id: z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid class ID"),
    }),
});

module.exports = {
    createClassSchema,
    addStudentSchema,
    getClassSchema,
};
