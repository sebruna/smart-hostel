// models/studentModel.js
import db from '../config/db.js';

const Student = {
    // Get all students with their linked user emails
    getAll: async () => {
        const query = `
            SELECT s.*, u.email, u.username 
            FROM students s
            LEFT JOIN users u ON s.user_id = u.user_id
        `;
        const [rows] = await db.query(query);
        return rows;
    },

    // Get student by ID
    getById: async (id) => {
        const query = `
            SELECT s.*, u.email, u.username 
            FROM students s
            LEFT JOIN users u ON s.user_id = u.user_id
            WHERE s.student_id = ?
        `;
        const [rows] = await db.query(query, [id]);
        return rows[0];
    },

    // Get student by admission number
    getByAdmissionNumber: async (admissionNumber) => {
        const [rows] = await db.query('SELECT * FROM students WHERE admission_number = ?', [admissionNumber]);
        return rows[0];
    },

    // Create a new student record
    create: async (studentData) => {
        const { 
            user_id, 
            admission_number, 
            first_name, 
            last_name, 
            gender, 
            date_of_birth, 
            phone_number, 
            emergency_contact_name, 
            emergency_contact_phone, 
            address, 
            qr_code_token 
        } = studentData;

        const query = `
            INSERT INTO students (
                user_id, admission_number, first_name, last_name, gender, 
                date_of_birth, phone_number, emergency_contact_name, 
                emergency_contact_phone, address, qr_code_token
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `;

        const [result] = await db.query(query, [
            user_id || null, 
            admission_number, 
            first_name, 
            last_name, 
            gender, 
            date_of_birth, 
            phone_number, 
            emergency_contact_name, 
            emergency_contact_phone, 
            address, 
            qr_code_token
        ]);

        return { student_id: result.insertId, admission_number, first_name, last_name };
    },

    // Update student details
    update: async (id, studentData) => {
        const { 
            first_name, 
            last_name, 
            gender, 
            date_of_birth, 
            phone_number, 
            emergency_contact_name, 
            emergency_contact_phone, 
            address 
        } = studentData;

        const query = `
            UPDATE students SET 
                first_name = ?, last_name = ?, gender = ?, date_of_birth = ?, 
                phone_number = ?, emergency_contact_name = ?, emergency_contact_phone = ?, address = ?
            WHERE student_id = ?
        `;

        await db.query(query, [
            first_name, last_name, gender, date_of_birth, 
            phone_number, emergency_contact_name, emergency_contact_phone, address, id
        ]);

        return { student_id: id, first_name, last_name };
    },

    // Delete student record
    delete: async (id) => {
        const [result] = await db.query('DELETE FROM students WHERE student_id = ?', [id]);
        return result.affectedRows;
    }
};

export default Student;