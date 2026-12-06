// routes/roomRoutes.js
import express from 'express';
import { 
    getBlocks, 
    createBlock, 
    getRooms, 
    createRoom, 
    getBedsByRoom, 
    createBed, 
    deleteBed, 
    getBeds
} from '../controllers/roomController.js';
import { verifyToken } from '../middleware/authMiddleware.js';

const router = express.Router();

// Block endpoints
router.get('/blocks', verifyToken, getBlocks);
router.post('/blocks', verifyToken, createBlock);

// Room endpoints
router.get('/', verifyToken, getRooms);
router.post('/', verifyToken, createRoom);

// Bed endpoints
router.get('/:roomId/beds', verifyToken, getBedsByRoom);
router.get('/beds', verifyToken, getBeds);
router.post('/beds', verifyToken, createBed);
router.delete('/beds/:bedId', verifyToken, deleteBed);

export default router;