// routes/supportRoutes.js
import express from 'express';
import { 
    createMaintenance, 
    getMaintenance, 
    updateMaintenance, 
    createComplaint, 
    getComplaints, 
    createAnnouncement, 
    getAnnouncements, 
    getAuditLogs 
} from '../controllers/supportController.js';
import { verifyToken } from '../middleware/authMiddleware.js';

const router = express.Router();

// Maintenance endpoints
router.get('/maintenance', verifyToken, getMaintenance);
router.post('/maintenance', verifyToken, createMaintenance);
router.put('/maintenance/:id', verifyToken, updateMaintenance);

// Complaints endpoints
router.get('/complaints', verifyToken, getComplaints);
router.post('/complaints', verifyToken, createComplaint);

// Announcement endpoints
router.get('/announcements', verifyToken, getAnnouncements);
router.post('/announcements', verifyToken, createAnnouncement);

// Audit logs endpoint
router.get('/audit-logs', verifyToken, getAuditLogs);

export default router;