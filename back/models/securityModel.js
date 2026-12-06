// models/securityModel.js
import db from '../config/db.js';

const SecurityModel = {
    // --- ENTRY / EXIT LOGS ---
    // Find student by QR token to process gate scan
    getStudentByQrToken: async (token) => {
        const query = `
            SELECT s.*, 
                   r.room_number, 
                   b.block_name 
            FROM students s
            LEFT JOIN room_allocations ra ON s.student_id = ra.student_id AND ra.status = 'Active'
            LEFT JOIN beds bed ON ra.bed_id = bed.bed_id
            LEFT JOIN rooms r ON bed.room_id = r.room_id
            LEFT JOIN blocks b ON r.block_id = b.block_id
            WHERE s.qr_code_token = ?
        `;
        const [rows] = await db.query(query, [token]);
        return rows[0];
    },

    logEntryExit: async (data) => {
        const { student_id, log_type, scanner_device_id } = data;
        const [result] = await db.query(
            'INSERT INTO entry_exit_logs (student_id, log_type, scanner_device_id) VALUES (?, ?, ?)',
            [student_id, log_type, scanner_device_id || 'Gate-Scanner-01']
        );
        return { log_id: result.insertId, student_id, log_type, timestamp: new Date() };
    },

    getAllLogs: async () => {
        const query = `
            SELECT 
                l.*, 
                CONCAT(s.first_name, ' ', s.last_name) AS student_name, 
                s.admission_number,
                s.phone_number
            FROM entry_exit_logs l
            JOIN students s ON l.student_id = s.student_id
            ORDER BY l.timestamp DESC
            LIMIT 100
        `;
        const [rows] = await db.query(query);
        return rows;
    },

    // --- VISITOR REGISTRATION ---
    checkInVisitor: async (data) => {
        const { student_id, visitor_name, visitor_phone, national_id, purpose_of_visit, verified_by } = data;
        const [result] = await db.query(
            `INSERT INTO visitors (student_id, visitor_name, visitor_phone, national_id, purpose_of_visit, verified_by) 
             VALUES (?, ?, ?, ?, ?, ?)`,
            [student_id, visitor_name, visitor_phone, national_id, purpose_of_visit, verified_by]
        );
        return { visitor_id: result.insertId, visitor_name, student_id, check_in_time: new Date() };
    },

    checkOutVisitor: async (visitorId) => {
        await db.query(
            'UPDATE visitors SET check_out_time = CURRENT_TIMESTAMP WHERE visitor_id = ?',
            [visitorId]
        );
        return { visitor_id: visitorId, status: 'Checked-Out' };
    },

    getAllVisitors: async () => {
        const query = `
            SELECT 
                v.*, 
                CONCAT(s.first_name, ' ', s.last_name) AS student_name,
                s.admission_number,
                u.username AS verified_by_user
            FROM visitors v
            JOIN students s ON v.student_id = s.student_id
            LEFT JOIN users u ON v.verified_by = u.user_id
            ORDER BY v.check_in_time DESC
        `;
        const [rows] = await db.query(query);
        return rows;
    },

    getQrCode: async (id) => {
        const query = `
            SELECT qr_code_token
            FROM students
            WHERE user_id = ?
        `;
        const [rows] = await db.query(query, [id]);
        return rows[0];
    }
};

export default SecurityModel;