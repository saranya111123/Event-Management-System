const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');
const fs = require('fs');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Standardize uploads path to the root of the project
const uploadsDir = path.join(process.cwd(), 'uploads');
if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
    console.log('✅ Created root uploads directory at:', uploadsDir);
}

// Global Middleware
app.use(cors());
app.use(bodyParser.json());
app.use('/uploads', express.static(uploadsDir));

// Serve Frontend (Robust pathing for Railway Nixpacks)
const frontendPath = path.join(__dirname, '../frontend');
app.use(express.static(frontendPath));

// Main Entry Point
app.get('/', (req, res) => {
    res.sendFile(path.join(frontendPath, 'index.html'));
});

// Resource Routes
const authRoutes = require('./routes/auth');
const eventRoutes = require('./routes/events');

// Final Diagnostic Pulse (Self-Heal Route)
app.get('/api/health', async (req, res) => {
    const db = require('./db');
    const lastError = db.getLastError();
    
    try {
        await db.pool.execute('SELECT 1');
        res.json({ 
            status: 'UP', 
            database: 'CONNECTED',
            last_error: lastError 
        });
    } catch (err) {
        res.status(500).json({ 
            status: 'DOWN', 
            database: 'ERROR', 
            details: err.message,
            stack: err.stack,
            startup_error: lastError
        });
    }
});

app.use('/api/auth', authRoutes);
app.use('/api/events', eventRoutes);

/**
 * GLOBAL ERROR INTERCEPTOR
 * Prevents "Error 500" from being an empty HTML page.
 * Forces the server to send JSON details to the frontend.
 */
app.use((err, req, res, next) => {
    console.error('🔥 SERVER CRASH DETECTED:', err.stack);
    res.status(500).json({ 
        error: 'Backend Failure', 
        details: err.message,
        path: req.path
    });
});

app.listen(PORT, () => {
    console.log(`🚀 Server is running on port ${PORT}`);
});
