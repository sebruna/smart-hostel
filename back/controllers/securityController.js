// controllers/securityController.js
import SecurityModel from '../models/securityModel.js';
import QRCode from 'qrcode';

// Gate QR Scan Controller
export const scanQrCode = async (req, res) => {
    try {
        const { qr_code_token, log_type, scanner_device_id } = req.body;

        if (!qr_code_token || !log_type) {
            return res.status(400).json({ success: false, message: 'QR token and log type (Entry/Exit) are required' });
        }

        // Verify student token exists
        const student = await SecurityModel.getStudentByQrToken(qr_code_token);
        if (!student) {
            return res.status(404).json({ success: false, message: 'Invalid QR code. Student not found.' });
        }

        // Record the scan log
        const log = await SecurityModel.logEntryExit({
            student_id: student.student_id,
            log_type,
            scanner_device_id
        });

        res.status(200).json({
            success: true,
            message: `Gate ${log_type} recorded successfully`,
            data: {
                student: {
                    name: `${student.first_name} ${student.last_name}`,
                    admission_number: student.admission_number,
                    room: student.room_number || 'Unassigned',
                    block: student.block_name || 'N/A'
                },
                log_details: log
            }
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

export const getEntryExitLogs = async (req, res) => {
    try {
        const logs = await SecurityModel.getAllLogs();
        res.status(200).json({ success: true, data: logs });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Visitor Controllers
export const checkInVisitor = async (req, res) => {
    try {
        const { student_id, visitor_name, visitor_phone, national_id, purpose_of_visit } = req.body;
        const verified_by = req.user.user_id; // Security guard user ID from JWT
        
        if (!student_id || !visitor_name || !visitor_phone) {
            return res.status(400).json({ success: false, message: 'Student ID, visitor name, and phone are required' });
        }

        const visitor = await SecurityModel.checkInVisitor({
            student_id,
            visitor_name,
            visitor_phone,
            national_id,
            purpose_of_visit,
            verified_by
        });
        console.log(visitor);
        res.status(201).json({ success: true, message: 'Visitor checked in successfully', data: visitor });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

export const checkOutVisitor = async (req, res) => {
    try {
        const result = await SecurityModel.checkOutVisitor(req.params.id);
        res.status(200).json({ success: true, message: 'Visitor checked out successfully', data: result });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

export const getVisitors = async (req, res) => {
    try {
        const visitors = await SecurityModel.getAllVisitors();
        res.status(200).json({ success: true, data: visitors });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

export const getQrCode = async (req, res) => {
    const id = req.user.user_id;
    console.log(id);
    try {
        const qrCode = await SecurityModel.getQrCode(id);
        qrCode.qr_image = await QRCode.toString(qrCode.qr_code_token, {type:'svg'}, (err,svg)=>{
            if (err) {
                console.error("Error generating QR code: ", err);
                return;
            }
        });
        res.status(200).json({ success: true, data: qrCode }); 
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
        console.error(error);
    }
};