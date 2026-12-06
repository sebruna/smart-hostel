// models/userModel.js
import db from '../config/db.js';

const User = {
    // Get all users with their role details
    getAll: async () => {
        const query = `
            SELECT u.user_id, u.username, u.email, u.is_active, u.created_at, r.role_name 
            FROM users u
            JOIN roles r ON u.role_id = r.role_id
            ORDER BY r.role_name DESC
        `;
        const [rows] = await db.query(query);
        return rows;
    },

    // Get user by ID
    getById: async (id) => {
        const query = `
            SELECT u.user_id, u.username, u.email, u.is_active, u.created_at, r.role_name
            FROM users u
            JOIN roles r ON u.role_id = r.role_id
            WHERE u.user_id = ?
        `;
        const [rows] = await db.query(query, [id]);
        return rows[0];
    },

    // Find user by email (used for login)
    getByEmail: async (email) => {
        const query = `
            SELECT u.*, r.role_name, r.role_id 
            FROM users u
            JOIN roles r ON u.role_id = r.role_id
            WHERE u.email = ?
        `;
        const [rows] = await db.query(query, [email]);
        return rows[0];
    },

    // Create a new user
    create: async (userData) => {
        const { role_id, username, email, password_hash } = userData;
        const [result] = await db.query(
            'INSERT INTO users (role_id, username, email, password_hash) VALUES (?, ?, ?, ?)',
            [role_id, username, email, password_hash]
        );
        return { user_id: result.insertId, role_id, username, email };
    },

    // Update user status (active/inactive) or role
    update: async (id, userData) => {
        const { role_id, is_active } = userData;
        await db.query(
            'UPDATE users SET role_id = ?, is_active = ? WHERE user_id = ?',
            [role_id, is_active, id]
        );
        return { user_id: id, role_id, is_active };
    },

    // Delete a user
    delete: async (id) => {
        const [result] = await db.query('DELETE FROM users WHERE user_id = ?', [id]);
        return result.affectedRows;
    }
};

export default User;