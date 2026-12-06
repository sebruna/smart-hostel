// routes/securityRoutes.js
import express from 'express';
import { 
    scanQrCode, 
    getEntryExitLogs, 
    checkInVisitor, 
    checkOutVisitor, 
    getVisitors, 
    getQrCode
} from '../controllers/securityController.js';
import { verifyToken } from '../middleware/authMiddleware.js';

const router = express.Router();

// Gate QR scanner endpoints
router.post('/scan', verifyToken, scanQrCode);
router.get('/logs', verifyToken, getEntryExitLogs);
router.get('/qrCode', verifyToken, getQrCode);

// Visitor management endpoints
router.get('/visitors', verifyToken, getVisitors);
router.post('/visitors/check-in', verifyToken, checkInVisitor);
router.put('/visitors/:id/check-out', verifyToken, checkOutVisitor);

export default router;