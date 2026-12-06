// controllers/financeController.js
import FinanceModel from '../models/financeModel.js';
import crypto from 'crypto';
import SupportModel from '../models/supportModel.js';

// Fee Structure endpoints
export const getFeeStructures = async (req, res) => {
    try {
        const data = await FinanceModel.getAllFeeStructures();
        res.status(200).json({ success: true, data });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

export const createFeeStructure = async (req, res) => {
    try {
        const { room_type, academic_term, amount, due_date } = req.body;
        if (!room_type || !academic_term || !amount || !due_date) {
            return res.status(400).json({ success: false, message: 'All fee structure fields are required' });
        }
        const data = await FinanceModel.createFeeStructure({ room_type, academic_term, amount, due_date });
        res.status(201).json({ success: true, message: 'Fee structure created successfully', data });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Student Fees endpoints
export const getStudentFees = async (req, res) => {
    try {
        const data = await FinanceModel.getAllStudentFees();
        res.status(200).json({ success: true, data });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

export const assignFeeToStudent = async (req, res) => {
    try {
        const { student_id, fee_structure_id } = req.body;
        if (!student_id || !fee_structure_id) {
            return res.status(400).json({ success: false, message: 'Student ID and Fee Structure ID are required' });
        }
        const data = await FinanceModel.assignFeeToStudent({ student_id, fee_structure_id });
        res.status(201).json({ success: true, message: 'Fee assigned to student successfully', data });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Payments & Receipts endpoints
export const recordPayment = async (req, res) => {
    try {
        const { student_fee_id, amount_paid, payment_method, transaction_reference } = req.body;
        const received_by = req.user.user_id; // From JWT

        if (!student_fee_id || !amount_paid || !payment_method) {
            return res.status(400).json({ success: false, message: 'Required payment details are missing' });
        }
        
        // Generate a unique receipt number automatically (e.g., RCP-9F8A2B)
        const receipt_number = `RCP-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;

        const data = await FinanceModel.recordPayment({
            student_fee_id,
            amount_paid,
            payment_method,
            transaction_reference,
            receipt_number,
            received_by
        });
        await SupportModel.logAuditAction({user_id:received_by, action:"Fee Payments", table_affected:"Payments Table", record_id:student_fee_id});
        res.status(201).json({ success: true, message: 'Payment recorded and receipt generated successfully', data });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

export const getPayments = async (req, res) => {
    try {
        const data = await FinanceModel.getAllPayments();
        res.status(200).json({ success: true, data });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};