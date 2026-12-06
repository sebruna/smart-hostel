// models/roomModel.js
import db from '../config/db.js';

const RoomModel = {
    // --- BLOCKS ---
    getAllBlocks: async () => {
        const [rows] = await db.query('SELECT * FROM blocks');
        return rows;
    },

    createBlock: async (blockData) => {
        const { block_name, description } = blockData;
        const [result] = await db.query(
            'INSERT INTO blocks (block_name, description) VALUES (?, ?)',
            [block_name, description]
        );
        return { block_id: result.insertId, block_name, description };
    },

    // --- ROOMS ---
    getAllRooms: async () => {
        const query = `
            SELECT r.*, b.block_name 
            FROM rooms r
            JOIN blocks b ON r.block_id = b.block_id
        `;
        const [rows] = await db.query(query);
        return rows;
    },

    getRoomById: async (roomId) => {
        const query = `
            SELECT r.*, b.block_name 
            FROM rooms r
            JOIN blocks b ON r.block_id = b.block_id
            WHERE r.room_id = ?
        `;
        const [rows] = await db.query(query, [roomId]);
        return rows[0];
    },

    createRoom: async (roomData) => {
        const { block_id, room_number, room_type, floor_number, status } = roomData;
        const [result] = await db.query(
            'INSERT INTO rooms (block_id, room_number, room_type, floor_number, status) VALUES (?, ?, ?, ?, ?)',
            [block_id, room_number, room_type, floor_number, status || 'Available']
        );
        return { room_id: result.insertId, block_id, room_number, room_type, floor_number };
    },

    // --- BEDS ---
    getBedsByRoom: async (roomId) => {
        const [rows] = await db.query('SELECT * FROM beds WHERE room_id = ?', [roomId]);
        return rows;
    },

    getBeds: async () => {
        const [rows] = await db.query('SELECT * FROM beds', []);
        return rows;
    },

    createBed: async (bedData) => {
        const { room_id, bed_number, status } = bedData;
        const [result] = await db.query(
            'INSERT INTO beds (room_id, bed_number, status) VALUES (?, ?, ?)',
            [room_id, bed_number, status || 'Available']
        );
        return { bed_id: result.insertId, room_id, bed_number };
    },

    deleteBed: async (bedId) => {
        const [result] = await db.query('DELETE FROM beds WHERE bed_id = ?', [bedId]);
        return result.affectedRows;
    }
};

export default RoomModel;