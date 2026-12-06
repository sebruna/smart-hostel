// controllers/supportController.js
import SupportModel from '../models/supportModel.js';

// Maintenance Controllers
export const createMaintenance = async (req, res) => {
    try {
        const { room_id, student_id, issue_title, description, priority } = req.body;
        
        if (!room_id || !student_id || !issue_title || !description) {
            return res.status(400).json({ success: false, message: 'Required maintenance fields are missing' });
        }
        const data = await SupportModel.createMaintenanceRequest({
            room_id, student_id, issue_title, description, priority
        });
        res.status(201).json({ success: true, message: 'Maintenance request logged successfully', data });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
        console.error(error.message)
    }
};

export const getMaintenance = async (req, res) => {
    try {
        const data = await SupportModel.getAllMaintenanceRequests();
        res.status(200).json({ success: true, data });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

export const updateMaintenance = async (req, res) => {
    try {
        const { status } = req.body;
        const data = await SupportModel.updateMaintenanceStatus(req.params.id, status);
        res.status(200).json({ success: true, message: 'Maintenance status updated', data });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Complaint Controllers
export const createComplaint = async (req, res) => {
    try {
        const { student_id, subject, category, details } = req.body;
        console.error(req.body)
        if (!student_id || !subject || !category || !details) {
            return res.status(400).json({ success: false, message: 'All complaint fields are required' });
        }
        const data = await SupportModel.createComplaint({ studentId:student_id, subject, category, details });
        res.status(201).json({ success: true, message: 'Complaint submitted successfully', data });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
        console.error(error.message)
    }
};

export const getComplaints = async (req, res) => {
    try {
        const data = await SupportModel.getAllComplaints();
        res.status(200).json({ success: true, data });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Announcement Controllers
export const createAnnouncement = async (req, res) => {
    try {
        const { title, content, target_audience } = req.body;
        const posted_by = req.user.user_id; // From JWT token
        if (!title || !content) {
            return res.status(400).json({ success: false, message: 'Title and content are required' });
        }
        const data = await SupportModel.createAnnouncement({ title, content, target_audience, posted_by });
        res.status(201).json({ success: true, message: 'Announcement posted successfully', data });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

export const getAnnouncements = async (req, res) => {
    try {
        const data = await SupportModel.getAllAnnouncements();
        res.status(200).json({ success: true, data });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Audit Log Controller
export const getAuditLogs = async (req, res) => {
    try {
        const data = await SupportModel.getAllAuditLogs();
        res.status(200).json({ success: true, data });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};