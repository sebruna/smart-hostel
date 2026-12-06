// routes/allocationRoutes.js
import express from 'express';
import { 
    getAllAllocations, 
    createAllocation, 
    checkoutAllocation 
} from '../controllers/allocationController.js';
import { verifyToken } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', verifyToken, getAllAllocations);
router.post('/', verifyToken, createAllocation);
router.put('/:id/checkout', verifyToken, checkoutAllocation);

export default router;