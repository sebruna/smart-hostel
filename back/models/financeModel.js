// models/financeModel.js
import db from '../config/db.js';

const FinanceModel = {
    // --- FEE STRUCTURES ---
    getAllFeeStructures: async () => {
        const [rows] = await db.query('SELECT * FROM fee_structures');
        return rows;
    },

    createFeeStructure: async (data) => {
        const { room_type, academic_term, amount, due_date } = data;
        const [result] = await db.query(
            'INSERT INTO fee_structures (room_type, academic_term, amount, due_date) VALUES (?, ?, ?, ?)',
            [room_type, academic_term, amount, due_date]
        );
        return { fee_structure_id: result.insertId, room_type, academic_term, amount };
    },

    // --- STUDENT FEES & BALANCES ---
    getAllStudentFees: async () => {
        const query = `
            SELECT 
                sf.*, 
                CONCAT(s.first_name, ' ', s.last_name) AS student_name, 
                s.admission_number,
                fs.academic_term, 
                fs.room_type
            FROM student_fees sf
            JOIN students s ON sf.student_id = s.student_id
            JOIN fee_structures fs ON sf.fee_structure_id = fs.fee_structure_id
        `;
        const [rows] = await db.query(query);
        return rows;
    },

    assignFeeToStudent: async (data) => {
        const { student_id, fee_structure_id } = data;

        // Fetch total amount from fee structure
        const [feeStruct] = await db.query('SELECT amount FROM fee_structures WHERE fee_structure_id = ?', [fee_structure_id]);
        if (!feeStruct.length) throw new Error('Fee structure not found');
        const total_amount = feeStruct[0].amount;

        const query = `
            INSERT INTO student_fees (student_id, fee_structure_id, total_amount, paid_amount, status)
            VALUES (?, ?, ?, 0.00, 'Unpaid')
        `;
        const [result] = await db.query(query, [student_id, fee_structure_id, total_amount]);
        return { student_fee_id: result.insertId, student_id, total_amount };
    },

    // --- PAYMENTS & RECEIPTS ---
    recordPayment: async (paymentData) => {
        const { student_fee_id, amount_paid, payment_method, transaction_reference, receipt_number, received_by } = paymentData;

        const connection = await db.getConnection();
        try {
            await connection.beginTransaction();

            // 1. Insert payment record
            const paymentQuery = `
                INSERT INTO payments (student_fee_id, amount_paid, payment_method, transaction_reference, receipt_number, received_by)
                VALUES (?, ?, ?, ?, ?, ?)
            `;
            const [result] = await connection.query(paymentQuery, [
                student_fee_id, amount_paid, payment_method, transaction_reference, receipt_number, received_by
            ]);

            // 2. Update paid_amount and status in student_fees
            const [feeRow] = await connection.query('SELECT total_amount, paid_amount FROM student_fees WHERE student_fee_id = ?', [student_fee_id]);
            const currentPaid = Number(feeRow[0].paid_amount) + Number(amount_paid);
            const totalAmount = Number(feeRow[0].total_amount);

            let newStatus = 'Partially Paid';
            if (currentPaid >= totalAmount) {
                newStatus = 'Paid';
            }

            await connection.query(
                'UPDATE student_fees SET paid_amount = ?, status = ? WHERE student_fee_id = ?',
                [currentPaid, newStatus, student_fee_id]
            );

            await connection.commit();
            connection.release();

            return { payment_id: result.insertId, receipt_number, amount_paid, new_status: newStatus };
        } catch (error) {
            await connection.rollback();
            connection.release();
            throw error;
        }
    },

    getAllPayments: async () => {
        const query = `
            SELECT 
                p.*, 
                CONCAT(s.first_name, ' ', s.last_name) AS student_name,
                s.admission_number,
                u.username AS received_by_user
            FROM payments p
            JOIN student_fees sf ON p.student_fee_id = sf.student_fee_id
            JOIN students s ON sf.student_id = s.student_id
            LEFT JOIN users u ON p.received_by = u.user_id
        `;
        const [rows] = await db.query(query);
        return rows;
    }
};

export default FinanceModel;