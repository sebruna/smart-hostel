// models/supportModel.js
import db from '../config/db.js';

const SupportModel = {
    // --- MAINTENANCE REQUESTS ---
    createMaintenanceRequest: async (data) => {
        const { room_id, student_id, issue_title, description, priority } = data;
        const [row] = await db.query(`SELECT student_id FROM students WHERE user_id = ?`,[student_id]);
        const reported_by = row[0].student_id;
        const [result] = await db.query(
            `INSERT INTO maintenance_requests (room_id, reported_by, issue_title, description, priority, status) 
             VALUES (?, ?, ?, ?, ?, 'Pending')`,
            [room_id, reported_by, issue_title, description, priority || 'Medium']
        );
        return { request_id: result.insertId, issue_title, status: 'Pending' };
    },

    getAllMaintenanceRequests: async () => {
        const query = `
            SELECT 
                m.*, 
                r.room_number, 
                bk.block_name,
                CONCAT(s.first_name, ' ', s.last_name) AS student_name
            FROM maintenance_requests m
            JOIN rooms r ON m.room_id = r.room_id
            JOIN blocks bk ON r.block_id = bk.block_id
            JOIN students s ON m.reported_by = s.student_id
            ORDER BY m.created_at DESC
        `;
        const [rows] = await db.query(query);
        return rows;
    },

    updateMaintenanceStatus: async (requestId, status) => {
        const resolved_at = (status === 'Resolved') ? new Date() : null;
        await db.query(
            'UPDATE maintenance_requests SET status = ?, resolved_at = ? WHERE request_id = ?',
            [status, resolved_at, requestId]
        );
        return { request_id: requestId, status };
    },

    // --- COMPLAINTS & FEEDBACK ---
    createComplaint: async (data) => {
        const { studentId, subject, category, details } = data;
        const [row] = await db.query(`SELECT student_id FROM students WHERE user_id = ?`,[studentId]);
        const student_id = row[0].student_id;
        const [result] = await db.query(
            `INSERT INTO complaints (student_id, subject, category, details, status) 
             VALUES (?, ?, ?, ?, 'Open')`,
            [student_id, subject, category, details]
        );
        return { complaint_id: result.insertId, subject, status: 'Open' };
    },

    getAllComplaints: async () => {
        const query = `
            SELECT 
                c.*, 
                CONCAT(s.first_name, ' ', s.last_name) AS student_name,
                s.admission_number
            FROM complaints c
            JOIN students s ON c.student_id = s.student_id
            ORDER BY c.created_at DESC
        `;
        const [rows] = await db.query(query);
        return rows;
    },

    // --- ANNOUNCEMENTS ---
    createAnnouncement: async (data) => {
        const { title, content, target_audience, posted_by } = data;
        const [result] = await db.query(
            `INSERT INTO announcements (title, content, target_audience, posted_by) 
             VALUES (?, ?, ?, ?)`,
            [title, content, target_audience || 'All', posted_by]
        );
        return { announcement_id: result.insertId, title, target_audience };
    },

    getAllAnnouncements: async () => {
        const query = `
            SELECT 
                a.*, 
                u.username AS posted_by_user
            FROM announcements a
            JOIN users u ON a.posted_by = u.user_id
            ORDER BY a.created_at DESC
        `;
        const [rows] = await db.query(query);
        return rows;
    },

    // --- AUDIT LOGS ---
    logAuditAction: async (data) => {
        const { user_id, action, table_affected, record_id, ip_address } = data;
        await db.query(
            `INSERT INTO audit_logs (user_id, action, table_affected, record_id, ip_address) 
             VALUES (?, ?, ?, ?, ?)`,
            [user_id || null, action, table_affected || null, record_id || null, ip_address || null]
        );
    },

    getAllAuditLogs: async () => {
        const query = `
            SELECT 
                al.*, 
                u.username AS user_name
            FROM audit_logs al
            LEFT JOIN users u ON al.user_id = u.user_id
            ORDER BY al.performed_at DESC
            LIMIT 200
        `;
        const [rows] = await db.query(query);
        return rows;
    }
};

export default SupportModel;