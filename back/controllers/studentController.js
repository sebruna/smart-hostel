// controllers/studentController.js
import Student from '../models/studentModel.js';
import crypto from 'crypto';

// Get all students
export const getAllStudents = async (req, res) => {
    try {
        const students = await Student.getAll();
        res.status(200).json({ success: true, data: students });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Get student by ID
export const getStudentById = async (req, res) => {
    try {
        const student = await Student.getById(req.params.id);
        if (!student) {
            return res.status(404).json({ success: false, message: 'Student not found' });
        }
        res.status(200).json({ success: true, data: student });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Register a new student
export const createStudent = async (req, res) => {
    const qr_code_token ="TKN-" + crypto.randomBytes(4).toString('hex').toUpperCase();
    const admission_number = "23/U/" +crypto.randomBytes(4).toString('hex').toUpperCase() +"/SH";
    try {
        const { 
            user_id,  
            first_name, 
            last_name, 
            gender, 
            date_of_birth, 
            phone_number, 
            emergency_contact_name, 
            emergency_contact_phone, 
            address 
        } = req.body;
        

        if (!admission_number || !first_name || !last_name || !gender || !phone_number) {
            return res.status(400).json({ success: false, message: 'Required fields are missing' });
        }

        // Check if admission number already exists
        const existingStudent = await Student.getByAdmissionNumber(admission_number);
        if (existingStudent) {
            return res.status(400).json({ success: false, message: 'Admission number already registered' });
        }

        // Generate a secure unique QR code token for gate scanning later
        // const qr_code_token = crypto.randomBytes(32).toString('hex');

        const newStudent = await Student.create({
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
        });

        res.status(201).json({ 
            success: true, 
            message: 'Student registered successfully', 
            data: newStudent 
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Update student record
export const updateStudent = async (req, res) => {
    try {
        const updatedStudent = await Student.update(req.params.id, req.body);
        res.status(200).json({ success: true, message: 'Student updated successfully', data: updatedStudent });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Delete student record
export const deleteStudent = async (req, res) => {
    try {
        const affectedRows = await Student.delete(req.params.id);
        if (affectedRows === 0) {
            return res.status(404).json({ success: false, message: 'Student not found' });
        }
        res.status(200).json({ success: true, message: 'Student deleted successfully' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};