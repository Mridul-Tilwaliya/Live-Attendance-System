const ActiveSessionManager = require("../utils/ActiveSessionManager");
const attendanceService = require("../services/attendance.service");

const activeSessionManager = ActiveSessionManager.getInstance();

const broadcast = (wss, data) => {
    wss.clients.forEach((client) => {
        if (client.readyState === 1) { // WebSocket.OPEN
            client.send(JSON.stringify(data));
        }
    });
};

const handleMessage = async (wss, ws, message) => {
    try {
        const parsedMessage = JSON.parse(message);
        const { type, payload } = parsedMessage;

        switch (type) {
            case "ATTENDANCE_MARKED":
                if (ws.user.role !== "teacher") {
                    ws.send(JSON.stringify({ type: "ERROR", message: "Unauthorized" }));
                    return;
                }
                const { studentId, status } = payload;
                activeSessionManager.mark(studentId, status);
                
                // Broadcast update to everyone
                broadcast(wss, {
                    type: "ATTENDANCE_UPDATE",
                    payload: { studentId, status }
                });
                break;

            case "TODAY_SUMMARY":
                if (ws.user.role !== "teacher") {
                    ws.send(JSON.stringify({ type: "ERROR", message: "Unauthorized" }));
                    return;
                }
                const summary = activeSessionManager.getSummary();
                ws.send(JSON.stringify({ type: "SUMMARY_UPDATE", payload: summary }));
                break;

            case "MY_ATTENDANCE":
                if (ws.user.role !== "student") {
                    ws.send(JSON.stringify({ type: "ERROR", message: "Unauthorized" }));
                    return;
                }
                const myStatus = activeSessionManager.getStudentStatus(ws.user.userId);
                ws.send(JSON.stringify({ type: "MY_STATUS", payload: { status: myStatus } }));
                break;

            case "DONE":
                if (ws.user.role !== "teacher") {
                    ws.send(JSON.stringify({ type: "ERROR", message: "Unauthorized" }));
                    return;
                }
                const session = activeSessionManager.getSession();
                if (session) {
                    await attendanceService.persistSessionAttendance(session.classId, session.attendance);
                    activeSessionManager.clear();
                    broadcast(wss, { type: "SESSION_ENDED" });
                }
                break;

            default:
                ws.send(JSON.stringify({ type: "ERROR", message: "Unknown message type" }));
        }
    } catch (error) {
        console.error("WebSocket message error:", error);
        ws.send(JSON.stringify({ type: "ERROR", message: "Invalid message format" }));
    }
};

module.exports = { handleMessage };
