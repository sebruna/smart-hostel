// controllers/roomController.js
import RoomModel from '../models/roomModel.js';

// Blocks Controllers
export const getBlocks = async (req, res) => {
    try {
        const blocks = await RoomModel.getAllBlocks();
        res.status(200).json({ success: true, data: blocks });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

export const createBlock = async (req, res) => {
    try {
        const { block_name, description } = req.body;
        if (!block_name) {
            return res.status(400).json({ success: false, message: 'Block name is required' });
        }
        const newBlock = await RoomModel.createBlock({ block_name, description });
        res.status(201).json({ success: true, message: 'Block created successfully', data: newBlock });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Rooms Controllers
export const getRooms = async (req, res) => {
    try {
        const rooms = await RoomModel.getAllRooms();
        res.status(200).json({ success: true, data: rooms });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

export const createRoom = async (req, res) => {
    try {
        const { block_id, room_number, room_type, floor_number, status } = req.body;
        if (!block_id || !room_number || !room_type) {
            return res.status(400).json({ success: false, message: 'Block ID, room number, and type are required' });
        }
        const newRoom = await RoomModel.createRoom({ block_id, room_number, room_type, floor_number, status });
        res.status(201).json({ success: true, message: 'Room created successfully', data: newRoom });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Beds Controllers
export const getBedsByRoom = async (req, res) => {
    try {
        const beds = await RoomModel.getBedsByRoom(req.params.roomId);
        res.status(200).json({ success: true, data: beds });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

export const getBeds = async (req, res) => {
    try {
        const beds = await RoomModel.getBeds();
        res.status(200).json({ success: true, data: beds });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

export const createBed = async (req, res) => {
    try {
        const { room_id, bed_number, status } = req.body;
        console.log(req.body);
        
        if (!room_id || !bed_number) {
            return res.status(400).json({ success: false, message: 'Room ID and bed number are required' });
        }
        const newBed = await RoomModel.createBed({ room_id, bed_number, status });
        res.status(201).json({ success: true, message: 'Bed created successfully', data: newBed });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

export const deleteBed = async (req, res) => {
    try {
        const affectedRows = await RoomModel.deleteBed(req.params.bedId);
        if (affectedRows === 0) {
            return res.status(404).json({ success: false, message: 'Bed not found' });
        }
        res.status(200).json({ success: true, message: 'Bed deleted successfully' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};