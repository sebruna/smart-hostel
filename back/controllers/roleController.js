// controllers/roleController.js
import Role from '../models/roleModel.js';

export const getAllRoles = async (req, res) => {
    try {
        const roles = await Role.getAll();
        res.status(200).json({ success: true, data: roles });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

export const getRoleById = async (req, res) => {
    try {
        const role = await Role.getById(req.params.id);
        if (!role) {
            return res.status(404).json({ success: false, message: 'Role not found' });
        }
        res.status(200).json({ success: true, data: role });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

export const createRole = async (req, res) => {
    try {
        const { role_name, description } = req.body;
        if (!role_name) {
            return res.status(400).json({ success: false, message: 'Role name is required' });
        }
        const newRole = await Role.create({ role_name, description });
        res.status(201).json({ success: true, message: 'Role created successfully', data: newRole });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

export const updateRole = async (req, res) => {
    try {
        const { role_name, description } = req.body;
        const updatedRole = await Role.update(req.params.id, { role_name, description });
        res.status(200).json({ success: true, message: 'Role updated successfully', data: updatedRole });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

export const deleteRole = async (req, res) => {
    try {
        const affectedRows = await Role.delete(req.params.id);
        if (affectedRows === 0) {
            return res.status(404).json({ success: false, message: 'Role not found' });
        }
        res.status(200).json({ success: true, message: 'Role deleted successfully' });
    } catch (error) {
        if (error.code === 'ER_ROW_IS_REFERENCED_2') {
            return res.status(400).json({ success: false, message: 'Cannot delete role because users are assigned to it.' });
        }
        res.status(500).json({ success: false, message: error.message });
    }
};