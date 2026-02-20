const WebSocket = require("ws");
const jwt = require("jsonwebtoken");
const url = require("url");
const { handleMessage } = require("./wsHandlers");

const initializeWebSocket = (server) => {
    const wss = new WebSocket.Server({ noServer: true });

    server.on("upgrade", (request, socket, head) => {
        const parsedUrl = url.parse(request.url, true);
        const token = parsedUrl.query.token;

        if (!token) {
            socket.write("HTTP/1.1 401 Unauthorized\r\n\r\n");
            socket.destroy();
            return;
        }

        jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
            if (err) {
                socket.write("HTTP/1.1 401 Unauthorized\r\n\r\n");
                socket.destroy();
                return;
            }

            wss.handleUpgrade(request, socket, head, (ws) => {
                ws.user = decoded;
                wss.emit("connection", ws, request);
            });
        });
    });

    wss.on("connection", (ws) => {
        console.log(`User connected: ${ws.user.userId} (${ws.user.role})`);

        ws.on("message", (message) => {
            handleMessage(wss, ws, message);
        });

        ws.on("close", () => {
            console.log("Client disconnected");
        });
        
        // Send a welcome message
        ws.send(JSON.stringify({ type: "CONNECTED", message: "Connected to Live Attendance System" }));
    });

    return wss;
};

module.exports = initializeWebSocket;
