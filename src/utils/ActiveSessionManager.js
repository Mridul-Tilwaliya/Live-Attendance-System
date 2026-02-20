class ActiveSessionManager {
    constructor() {
        this.session = null;
    }

    static getInstance() {
        if (!ActiveSessionManager.instance) {
            ActiveSessionManager.instance = new ActiveSessionManager();
        }
        return ActiveSessionManager.instance;
    }

    start(classId) {
        this.session = {
            classId,
            startedAt: new Date().toISOString(),
            attendance: {},
        };
        return this.session;
    }

    mark(studentId, status) {
        if (!this.session) return null;
        this.session.attendance[studentId] = status;
        return { studentId, status };
    }

    getSummary() {
        if (!this.session) return null;
        const values = Object.values(this.session.attendance);
        const present = values.filter((s) => s === "present").length;
        const absent = values.filter((s) => s === "absent").length;
        const total = values.length;
        return { present, absent, total };
    }

    getStudentStatus(studentId) {
        if (!this.session) return null;
        return this.session.attendance[studentId] || "not yet updated";
    }

    getSession() {
        return this.session;
    }

    clear() {
        this.session = null;
    }
}

ActiveSessionManager.instance = null;

module.exports = ActiveSessionManager;
