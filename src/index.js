// src/index.js
require('dotenv').config();
const express = require('express');
const http = require('http');
const mongoose = require('mongoose');
const { Server } = require('socket.io');

const { getLatestPrices, checkAlerts, CACHE_TTL_SECONDS } = require('./services/PriceService');
const alertRoutes = require('./routes/alertRoutes'); // For CRUD operations on alerts

const app = express();
const server = http.createServer(app);
const io = new Server(server);

const PORT = process.env.PORT || 3000;
const CRYPTOS_TO_MONITOR = ['bitcoin', 'ethereum', 'ripple']; 

// --- Database Connection ---
mongoose.connect(process.env.MONGODB_URI)
    .then(() => console.log('MongoDB connected successfully.'))
    .catch(err => console.error('MongoDB connection error:', err));

// --- Middleware and Routes ---
app.use(express.json());
app.use(express.static('public')); // Serve frontend
app.use('/api/alerts', alertRoutes);

// --- Real-Time Monitoring Loop ---
const startMonitoring = () => {
    const MONITOR_INTERVAL = CACHE_TTL_SECONDS * 1000; 

    // Function to fetch, check, and broadcast
    const monitor = async () => {
        console.log(`[${new Date().toLocaleTimeString()}] Fetching/Checking prices...`);
        try {
            const prices = await getLatestPrices(CRYPTOS_TO_MONITOR);
            
            // 1. Broadcast latest prices to all connected clients
            io.sockets.emit('priceUpdate', prices);
            console.log(`[${new Date().toLocaleTimeString()}] Prices broadcasted. BTC: ${prices.bitcoin?.usd}`);

            // 2. Check and trigger alerts
            await checkAlerts(prices, io);
        } catch (error) {
            console.error('Monitoring failed:', error.message);
        }
    };

    // Run immediately and then repeat
    monitor(); 
    setInterval(monitor, MONITOR_INTERVAL);
};

// --- Socket.IO Connection ---
io.on('connection', (socket) => {
    console.log('A user connected:', socket.id);
    // Send initial prices on connection (optional, frontend can request it)
    socket.on('disconnect', () => {
        console.log('User disconnected:', socket.id);
    });
});

// --- Start Server and Monitoring ---
server.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
    startMonitoring();
});