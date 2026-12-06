// models/roleModel.js
import db from '../config/db.js';

const Role = {
    getAll: async () => {
        const [rows] = await db.query('SELECT * FROM roles');
        return rows;
    },

    getById: async (id) => {
        const [rows] = await db.query('SELECT * FROM roles WHERE role_id = ?', [id]);
        return rows[0];
    },

    create: async (roleData) => {
        const { role_name, description } = roleData;
        const [result] = await db.query(
            'INSERT INTO roles (role_name, description) VALUES (?, ?)',
            [role_name, description]
        );
        return { role_id: result.insertId, role_name, description };
    },

    update: async (id, roleData) => {
        const { role_name, description } = roleData;
        await db.query(
            'UPDATE roles SET role_name = ?, description = ? WHERE role_id = ?',
            [role_name, description, id]
        );
        return { role_id: id, role_name, description };
    },

    delete: async (id) => {
        const [result] = await db.query('DELETE FROM roles WHERE role_id = ?', [id]);
        return result.affectedRows;
    }
};

export default Role;