# Live Attendance System

This is a backend application for a Live Attendance System, built with Node.js, Express, MongoDB, and WebSockets. It provides functionalities for user authentication (teachers and students), class management, and real-time attendance tracking.

## Features

*   **User Authentication**: Teacher and Student roles with JWT-based authentication.
*   **Class Management**: Teachers can create classes and add students.
*   **Real-time Attendance**: Teachers can start live attendance sessions for their classes, mark students present/absent, and view real-time summaries via WebSockets.
*   **Attendance Persistence**: Attendance records are saved to MongoDB.
*   **Role-Based Access Control**: Ensures that users can only access resources and perform actions relevant to their roles.
*   **Layered Architecture**: Clean separation of concerns using models, repositories, services, controllers, and routes.
*   **Input Validation**: Zod schemas for robust request validation.
*   **Centralized Error Handling**: Consistent error responses for API and WebSocket errors.

## Technologies Used

*   **Node.js**: JavaScript runtime environment.
*   **Express.js**: Web application framework.
*   **MongoDB**: NoSQL database for data storage.
*   **Mongoose**: ODM (Object Data Modeling) library for MongoDB.
*   **WebSockets (ws)**: For real-time communication.
*   **JWT (JSON Web Tokens)**: For authentication.
*   **Bcrypt**: For password hashing.
*   **Zod**: For schema validation.
*   **Dotenv**: For environment variable management.
*   **CORS**: For handling Cross-Origin Resource Sharing.

## Getting Started

### Prerequisites

*   Node.js (v14 or higher)
*   MongoDB (running instance)

### Installation

1.  **Clone the repository:**
    ```bash
    git clone https://github.com/Mridul-Tilwaliya/Live-Attendance-System.git
    cd Live-Attendance-System
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    ```

3.  **Environment Variables:**
    Create a `.env` file in the root directory and add the following:
    ```
    PORT=3000
    MONGODB_URI=mongodb://localhost:27017/live-attendance
    JWT_SECRET=supersecretkey123
    ```
    *   `PORT`: The port your server will run on.
    *   `MONGODB_URI`: Your MongoDB connection string.
    *   `JWT_SECRET`: A strong secret key for JWT signing.

### Running the Application

To start the server:
```bash
npm start
```
The server will run on the specified `PORT` (default: 3000). You will see console messages indicating successful database connection and server startup.

### Development Mode

For development with automatic restarts on file changes, you can use `nodemon` (install globally if you don't have it: `npm install -g nodemon`):
```bash
npm run dev
```

## API Endpoints

### Authentication

*   `POST /auth/signup` - Register a new user (teacher or student)
*   `POST /auth/login` - Log in a user and receive a JWT
*   `GET /auth/me` - Get the profile of the currently authenticated user

### Class Management

*   `POST /class` - Create a new class (Teacher only)
*   `POST /class/:id/add-student` - Add a student to a class (Teacher only)
*   `GET /class/:id` - Get class details (Teacher owner or enrolled Student)
*   `GET /class/students` - List all registered students (Teacher only)

### Attendance

*   `POST /attendance/start` - Start an in-memory attendance session for a class (Teacher only)
*   `GET /attendance/:id/my-attendance` - Get a student's persisted attendance for a specific class (Student only)

## WebSocket Communication

Connect to `ws://localhost:3000?token=<JWT>`

### Events (Teacher -> Server -> Broadcast)

*   `ATTENDANCE_MARKED`: Mark a student's attendance status.
    ```json
    { "type": "ATTENDANCE_MARKED", "payload": { "studentId": "...", "status": "present" } }
    ```
*   `TODAY_SUMMARY`: Request a summary of current attendance.
    ```json
    { "type": "TODAY_SUMMARY" }
    ```
*   `DONE`: Finalize the attendance session, persist to DB, and clear session.
    ```json
    { "type": "DONE" }
    ```

### Events (Server -> Client)

*   `CONNECTED`: Sent upon successful WebSocket connection.
*   `ATTENDANCE_UPDATE`: Broadcasted when a student's attendance is marked.
*   `SUMMARY_UPDATE`: Sent in response to `TODAY_SUMMARY` request.
*   `SESSION_ENDED`: Broadcasted when a session is finalized with `DONE`.
*   `ERROR`: Sent for any WebSocket-related errors.

## Testing

An end-to-end test script is available to verify the core functionalities:
```bash
node tests/test_e2e.js
```

## Project Structure

```
Live-Attendance-System/
├── .env
├── .gitignore
├── package.json
├── server.js                     # Entry point — HTTP + WS bootstrap
└── src/
    ├── app.js                    # Express app setup (middleware, routes)
    ├── config/
    │   └── db.js                 # Mongoose connection
    ├── models/
    │   ├── User.js
    │   ├── Class.js
    │   └── Attendance.js
    ├── schemas/                  # Zod validation schemas
    │   ├── auth.schema.js
    │   ├── class.schema.js
    │   └── attendance.schema.js
    ├── middlewares/
    │   ├── auth.js               # JWT verification → req.user
    │   ├── roleCheck.js          # Role guard factory
    │   ├── validate.js           # Zod middleware wrapper
    │   └── errorHandler.js       # Central error handler
    ├── repositories/             # DB access only — no business logic
    │   ├── user.repository.js
    │   ├── class.repository.js
    │   └── attendance.repository.js
    ├── services/                 # Business logic
    │   ├── auth.service.js
    │   ├── class.service.js
    │   └── attendance.service.js
    ├── controllers/              # Thin — validate, call service, respond
    │   ├── auth.controller.js
    │   ├── class.controller.js
    │   └── attendance.controller.js
    ├── routes/
    │   ├── auth.routes.js
    │   ├── class.routes.js
    │   └── attendance.routes.js
    ├── ws/
    │   ├── wsServer.js           # WS upgrade, auth, message router
    │   └── wsHandlers.js         # Event handlers (ATTENDANCE_MARKED, etc.)
    └── utils/
        ├── ActiveSessionManager.js  # Singleton for in-memory session
        ├── ApiError.js              # Custom error class
        └── response.js             # { success, data } / { success, error } helpers
```
