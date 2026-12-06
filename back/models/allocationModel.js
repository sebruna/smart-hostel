// models/allocationModel.js
import db from '../config/db.js';

const AllocationModel = {
    // Get all allocations with student names and bed/room details
    getAll: async () => {
        const query = `
            SELECT 
                ra.*, 
                CONCAT(s.first_name, ' ', s.last_name) AS student_name, 
                s.admission_number,
                r.room_number, 
                b.bed_number, 
                bk.block_name
            FROM room_allocations ra
            JOIN students s ON ra.student_id = s.student_id
            JOIN beds b ON ra.bed_id = b.bed_id
            JOIN rooms r ON b.room_id = r.room_id
            JOIN blocks bk ON r.block_id = bk.block_id
        `;
        const [rows] = await db.query(query);
        return rows;
    },

    // Get allocation by ID
    getById: async (id) => {
        const query = `
            SELECT 
                ra.*, 
                CONCAT(s.first_name, ' ', s.last_name) AS student_name, 
                r.room_number, 
                b.bed_number
            FROM room_allocations ra
            JOIN students s ON ra.student_id = s.student_id
            JOIN beds b ON ra.bed_id = b.bed_id
            JOIN rooms r ON b.room_id = r.room_id
            WHERE ra.allocation_id = ?
        `;
        const [rows] = await db.query(query, [id]);
        return rows[0];
    },

    // Check if a bed is currently available
    isBedAvailable: async (bedId) => {
        const [rows] = await db.query('SELECT status FROM beds WHERE bed_id = ?', [bedId]);
        if (!rows.length) return false;
        return rows[0].status === 'Available';
    },

    // Create a room allocation (Transaction-based to keep bed status synced)
    create: async (allocationData) => {
        const { student_id, bed_id, start_date, end_date, allocated_by } = allocationData;
        
        const connection = await db.getConnection();
        try {
            await connection.beginTransaction();

            // 1. Insert allocation record
            const insertQuery = `
                INSERT INTO room_allocations (student_id, bed_id, start_date, end_date, status, allocated_by)
                VALUES (?, ?, ?, ?, 'Active', ?)
            `;
            const [result] = await connection.query(insertQuery, [student_id, bed_id, start_date, end_date, allocated_by]);

            // 2. Update bed status to Occupied
            await connection.query('UPDATE beds SET status = "Occupied" WHERE bed_id = ?', [bed_id]);

            // 3. Update room status to Occupied (or check if all beds are full)
            const [bedRows] = await connection.query('SELECT room_id FROM beds WHERE bed_id = ?', [bed_id]);
            const roomId = bedRows[0].room_id;
            await connection.query('UPDATE rooms SET status = "Occupied" WHERE room_id = ?', [roomId]);

            await connection.commit();
            connection.release();

            return { allocation_id: result.insertId, student_id, bed_id, status: 'Active' };
        } catch (error) {
            await connection.rollback();
            connection.release();
            throw error;
        }
    },

    // Check-out student (frees up the bed)
    checkout: async (allocationId) => {
        const connection = await db.getConnection();
        try {
            await connection.beginTransaction();

            // 1. Get bed_id tied to this allocation
            const [allocRows] = await connection.query('SELECT bed_id FROM room_allocations WHERE allocation_id = ?', [allocationId]);
            if (!allocRows.length) throw new Error('Allocation not found');
            const bedId = allocRows[0].bed_id;

            // 2. Update allocation status
            await connection.query('UPDATE room_allocations SET status = "Checked-Out" WHERE allocation_id = ?', [allocationId]);

            // 3. Free the bed back to Available
            await connection.query('UPDATE beds SET status = "Available" WHERE bed_id = ?', [bedId]);

            // 4. Update room status back to Available
            const [bedRows] = await connection.query('SELECT room_id FROM beds WHERE bed_id = ?', [bedId]);
            const roomId = bedRows[0].room_id;
            await connection.query('UPDATE rooms SET status = "Available" WHERE room_id = ?', [roomId]);

            await connection.commit();
            connection.release();

            return { allocation_id: allocationId, status: 'Checked-Out' };
        } catch (error) {
            await connection.rollback();
            connection.release();
            throw error;
        }
    }
};

export default AllocationModel;