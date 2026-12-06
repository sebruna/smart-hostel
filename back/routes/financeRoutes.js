// routes/financeRoutes.js
import express from 'express';
import { 
    getFeeStructures, 
    createFeeStructure, 
    getStudentFees, 
    assignFeeToStudent, 
    recordPayment, 
    getPayments 
} from '../controllers/financeController.js';
import { verifyToken } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/structures', verifyToken, getFeeStructures);
router.post('/structures', verifyToken, createFeeStructure);

router.get('/student-fees', verifyToken, getStudentFees);
router.post('/student-fees', verifyToken, assignFeeToStudent);

router.get('/payments', verifyToken, getPayments);
router.post('/payments', verifyToken, recordPayment);

export default router;