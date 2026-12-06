// server.js
import express from 'express';
import cors from 'cors';
import 'dotenv/config.js';
import roleRoutes from './routes/roleRoutes.js';
import userRoutes from './routes/userRoutes.js';
import studentRoutes from './routes/studentRoutes.js';
import roomRoutes from './routes/roomRoutes.js';
import allocationRoutes from './routes/allocationRoutes.js';
import financeRoutes from './routes/financeRoutes.js';
import securityRoutes from './routes/securityRoutes.js';
import supportRoutes from './routes/supportRoutes.js';
import initDataBase from './config/initdb.js';

const app = express();

// Middleware
app.use(express.json());
app.use(cors());

// Use Routes
app.use('/api/roles', roleRoutes);
app.use('/api/users', userRoutes);
app.use('/api/students', studentRoutes);
app.use('/api/rooms', roomRoutes);
app.use('/api/allocations', allocationRoutes);
app.use('/api/finance', financeRoutes);
app.use('/api/security', securityRoutes);
app.use('/api/support', supportRoutes);

// Root route check
app.get('/', (req, res) => {
    res.send('Smart Hostel Management System API is running...');
});

initDataBase();

// Start Server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});