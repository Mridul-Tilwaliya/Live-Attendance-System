const WebSocket = require('ws');

const BASE_URL = 'http://localhost:3000';

async function runTest() {
    try {
        console.log('--- Starting System Test ---');

        // 1. Signup Teacher
        const teacherEmail = `teacher_${Date.now()}@test.com`;
        const teacherRes = await fetch(`${BASE_URL}/auth/signup`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                name: 'Test Teacher',
                email: teacherEmail,
                password: 'password123',
                role: 'teacher'
            })
        });
        const teacherData = await teacherRes.json();
        console.log('Teacher Signup:', teacherData.success ? 'SUCCESS' : 'FAILED', teacherData.error || '');
        if (!teacherData.success) return;

        // 2. Login Teacher
        const loginRes = await fetch(`${BASE_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                email: teacherEmail,
                password: 'password123'
            })
        });
        const loginData = await loginRes.json();
        const teacherToken = loginData.data.token;
        console.log('Teacher Login:', loginData.success ? 'SUCCESS' : 'FAILED');

        // 3. Create Class
        const classRes = await fetch(`${BASE_URL}/class`, {
            method: 'POST',
            headers: { 
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${teacherToken}`
            },
            body: JSON.stringify({
                className: 'Math 101'
            })
        });
        const classData = await classRes.json();
        const classId = classData.data._id;
        console.log('Create Class:', classData.success ? 'SUCCESS' : 'FAILED', classId);

        // 4. Signup Student
        const studentEmail = `student_${Date.now()}@test.com`;
        const studentRes = await fetch(`${BASE_URL}/auth/signup`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                name: 'Test Student',
                email: studentEmail,
                password: 'password123',
                role: 'student'
            })
        });
        const studentData = await studentRes.json();
        const studentId = studentData.data.id;
        console.log('Student Signup:', studentData.success ? 'SUCCESS' : 'FAILED');

        // 5. Login Student
        const studentLoginRes = await fetch(`${BASE_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                email: studentEmail,
                password: 'password123'
            })
        });
        const studentLoginData = await studentLoginRes.json();
        const studentToken = studentLoginData.data.token;
        console.log('Student Login:', studentLoginData.success ? 'SUCCESS' : 'FAILED');

        // 6. Add Student to Class (Teacher action)
        const addStudentRes = await fetch(`${BASE_URL}/class/${classId}/add-student`, {
            method: 'POST',
            headers: { 
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${teacherToken}`
            },
            body: JSON.stringify({
                studentId: studentId
            })
        });
        const addStudentData = await addStudentRes.json();
        console.log('Add Student to Class:', addStudentData.success ? 'SUCCESS' : 'FAILED');

        // 7. Start Attendance Session (Teacher action)
        // This is done via HTTP POST /attendance/start
        const startSessionRes = await fetch(`${BASE_URL}/attendance/start`, {
            method: 'POST',
            headers: { 
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${teacherToken}`
            },
            body: JSON.stringify({
                classId: classId
            })
        });
        const startSessionData = await startSessionRes.json();
        console.log('Start Attendance Session:', startSessionData.success ? 'SUCCESS' : 'FAILED');

        // 8. Test WebSocket Connection (Teacher)
        const wsUrl = `ws://localhost:3000?token=${teacherToken}`;
        const ws = new WebSocket(wsUrl);

        ws.on('open', () => {
            console.log('WebSocket Connected (Teacher): SUCCESS');
            
            // 9. Mark Attendance (Teacher via WS)
            const markMsg = {
                type: 'ATTENDANCE_MARKED',
                payload: {
                    studentId: studentId,
                    status: 'present'
                }
            };
            ws.send(JSON.stringify(markMsg));
            console.log('Sent ATTENDANCE_MARKED via WS');
            
            // Wait a bit and check summary
            setTimeout(() => {
                const summaryMsg = {
                    type: 'TODAY_SUMMARY'
                };
                ws.send(JSON.stringify(summaryMsg));
                console.log('Sent TODAY_SUMMARY via WS');
            }, 1000);

            // Finish session after checking
            setTimeout(() => {
                const doneMsg = {
                    type: 'DONE'
                };
                ws.send(JSON.stringify(doneMsg));
                console.log('Sent DONE via WS');
                // Close after a while
                setTimeout(() => ws.close(), 1000);
            }, 2000);
        });

        ws.on('message', (data) => {
            const msg = JSON.parse(data);
            console.log('WS Message Received:', msg.type, msg.payload || '');
        });

        ws.on('error', (err) => {
            console.error('WebSocket Error:', err);
        });

    } catch (error) {
        console.error('Test Failed:', error);
    }
}

runTest();
