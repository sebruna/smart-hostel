// controllers/userController.js
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import User from '../models/userModel.js';
import SupportModel from '../models/supportModel.js';

// Register a new user
export const registerUser = async (req, res) => {
    try {
        const { role_id, username, email, password } = req.body;

        if (!role_id || !username || !email || !password) {
            return res.status(400).json({ success: false, message: 'All fields are required' });
        }

        // Check if user already exists
        const existingUser = await User.getByEmail(email);
        if (existingUser) {
            return res.status(400).json({ success: false, message: 'Email is already registered' });
        }

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const password_hash = await bcrypt.hash(password, salt);

        const newUser = await User.create({ role_id, username, email, password_hash });
        await SupportModel.logAuditAction({user_id:role_id, action:"User registration"});
        res.status(201).json({ success: true, message: 'User registered successfully', data: newUser });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Login user
export const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ success: false, message: 'Email and password are required' });
        }

        const user = await User.getByEmail(email);
        if (!user || !user.is_active) {
            return res.status(401).json({ success: false, message: 'Invalid credentials or account is inactive' });
        }

        // Verify password
        const isMatch = await bcrypt.compare(password, user.password_hash);
        if (!isMatch) {
            return res.status(401).json({ success: false, message: 'Invalid credentials' });
        }

        // Generate JWT Token
        const token = jwt.sign(
            { user_id: user.user_id, email: user.email, role_name: user.role_name},
            process.env.JWT_SECRET || 'super_secret_hostel_key',
            { expiresIn: '1d' }
        );

        await SupportModel.logAuditAction({user_id:user.user_id, action:"User Login", table_affected:"User Table",});

        res.status(200).json({
            success: true,
            message: 'Login successful',
            token,
            data: {
                user_id: user.user_id,
                username: user.username,
                email: user.email,
                role: user.role_name,
                role_id:user.role_id 
            }
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Get all users
export const getAllUsers = async (req, res) => {
    try {
        const users = await User.getAll();
        res.status(200).json({ success: true, data: users });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Get user by ID
export const getUserById = async (req, res) => {
    try {
        const user = await User.getById(req.params.id);
        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }
        res.status(200).json({ success: true, data: user });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Delete user
export const deleteUser = async (req, res) => {
    try {
        const affectedRows = await User.delete(req.params.id);
        if (affectedRows === 0) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }
        res.status(200).json({ success: true, message: 'User deleted successfully' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};