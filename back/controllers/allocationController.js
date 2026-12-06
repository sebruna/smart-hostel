// controllers/allocationController.js
import AllocationModel from '../models/allocationModel.js';

export const getAllAllocations = async (req, res) => {
    try {
        const allocations = await AllocationModel.getAll();
        res.status(200).json({ success: true, data: allocations });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

export const createAllocation = async (req, res) => {
    try {
        const { student_id, bed_id, start_date, end_date } = req.body;
        const allocated_by = req.user.user_id; // Extracted from JWT token via middleware

        if (!student_id || !bed_id || !start_date || !end_date) {
            return res.status(400).json({ success: false, message: 'All booking fields are required' });
        }

        // Verify if bed is available
        const available = await AllocationModel.isBedAvailable(bed_id);
        if (!available) {
            return res.status(400).json({ success: false, message: 'Selected bed is already occupied or unavailable' });
        }

        const newAllocation = await AllocationModel.create({
            student_id,
            bed_id,
            start_date,
            end_date,
            allocated_by
        });

        res.status(201).json({ success: true, message: 'Room allocated successfully', data: newAllocation });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

export const checkoutAllocation = async (req, res) => {
    try {
        const result = await AllocationModel.checkout(req.params.id);
        res.status(200).json({ success: true, message: 'Student checked out successfully', data: result });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};