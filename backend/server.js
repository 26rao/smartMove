const express = require('express');
const http = require('http');
const cors = require('cors');
const { Server } = require('socket.io');
const axios = require('axios');
const trafficRoutes = require('./routes/traffic');
const cityRoutes = require('./routes/city');
const routesAPI = require('./routes/routes');

const app = express();
const server = http.createServer(app);

// CORS configuration
app.use(cors({ origin: '*' }));
app.use(express.json());

// Socket.IO setup
const io = new Server(server, {
    cors: {
        origin: '*',
        methods: ['GET', 'POST']
    }
});

// Make io available to routes
app.set('io', io);

// Store active vehicles
let activeVehicles = [];
let congestionScore = 0;

// Make activeVehicles available to routes
app.set('activeVehicles', activeVehicles);

// Store historical data (last 1 hour)
let vehicleHistory = [];
let congestionHistory = [];
const MAX_HISTORY_ENTRIES = 200; // Keep last 200 data points

// Routes
app.use('/api/traffic', trafficRoutes);
app.use('/api/city', cityRoutes);
app.use('/api/routes', routesAPI);

// Socket.IO connection handling
io.on('connection', (socket) => {
    console.log('✅ Client connected:', socket.id);

    // Send current state to new client
    socket.emit('vehicle_update', { vehicles: activeVehicles });
    socket.emit('congestion_update', { score: congestionScore });

    // Journey tracking events
    socket.on('journey:join', (journeyId) => {
        socket.join(`journey-${journeyId}`);
        console.log(`🚗 Socket ${socket.id} joined journey: ${journeyId}`);
    });

    socket.on('journey:leave', (journeyId) => {
        socket.leave(`journey-${journeyId}`);
        console.log(`🚗 Socket ${socket.id} left journey: ${journeyId}`);
    });

    socket.on('disconnect', () => {
        console.log('❌ Client disconnected:', socket.id);
    });
});

// API endpoint to receive vehicle updates from simulator
app.post('/api/vehicles/update', async (req, res) => {
    try {
        const vehicleData = req.body;

        // Update or add vehicle
        const index = activeVehicles.findIndex(v => v.vehicle_id === vehicleData.vehicle_id);
        if (index !== -1) {
            activeVehicles[index] = vehicleData;
        } else {
            activeVehicles.push(vehicleData);
        }

        // Broadcast to all connected clients
        io.emit('vehicle_update', vehicleData);

        // Calculate congestion if we have enough vehicles
        if (activeVehicles.length > 0) {
            try {
                // Call model service for congestion prediction
                const modelResponse = await axios.post('http://localhost:8000/predict', {
                    vehicles: activeVehicles
                });

                congestionScore = modelResponse.data.congestion_score || 0;

                // Broadcast congestion update
                io.emit('congestion_update', { score: congestionScore });
            } catch (modelError) {
                console.warn('⚠️ Model service unavailable, using fallback calculation');
                // Fallback: simple congestion calculation
                congestionScore = Math.min(100, activeVehicles.length * 5);
                io.emit('congestion_update', { score: congestionScore });
            }
        }

        res.json({ success: true, message: 'Vehicle updated' });
    } catch (error) {
        console.error('Error updating vehicle:', error);
        res.status(500).json({ success: false, error: error.message });
    }
});

// API endpoint to get all vehicles
app.get('/api/vehicles', (req, res) => {
    res.json({ vehicles: activeVehicles });
});

// API endpoint to get congestion score
app.get('/api/congestion', (req, res) => {
    res.json({ score: congestionScore });
});

// Analytics endpoints
app.get('/api/analytics/history', (req, res) => {
    res.json({
        vehicleHistory: vehicleHistory,
        congestionHistory: congestionHistory
    });
});

app.get('/api/analytics/speed-trends', (req, res) => {
    const speedData = vehicleHistory.map(entry => ({
        timestamp: entry.timestamp,
        avgSpeed: entry.avgSpeed,
        minSpeed: entry.minSpeed,
        maxSpeed: entry.maxSpeed
    }));
    res.json({ speedTrends: speedData });
});

app.get('/api/analytics/congestion-patterns', (req, res) => {
    const patterns = congestionHistory.map(entry => ({
        timestamp: entry.timestamp,
        score: entry.score,
        vehicleCount: entry.vehicleCount
    }));
    res.json({ patterns });
});

// Route optimization endpoint
app.post('/api/routes/optimize', (req, res) => {
    const { start, end } = req.body;

    // Mock route optimization (in production, use actual routing algorithm)
    const routes = [
        {
            id: 1,
            name: 'Fastest Route',
            distance: `${(Math.random() * 5 + 10).toFixed(1)} km`,
            duration: `${Math.floor(Math.random() * 10 + 15)} min`,
            congestion: congestionScore < 30 ? 'Low' : congestionScore < 60 ? 'Medium' : 'High',
            color: '#10b981',
            waypoints: [start, end]
        },
        {
            id: 2,
            name: 'Shortest Route',
            distance: `${(Math.random() * 3 + 8).toFixed(1)} km`,
            duration: `${Math.floor(Math.random() * 10 + 18)} min`,
            congestion: congestionScore < 40 ? 'Medium' : 'High',
            color: '#f59e0b',
            waypoints: [start, end]
        },
        {
            id: 3,
            name: 'Least Congested',
            distance: `${(Math.random() * 6 + 12).toFixed(1)} km`,
            duration: `${Math.floor(Math.random() * 8 + 17)} min`,
            congestion: 'Very Low',
            color: '#667eea',
            waypoints: [start, end]
        }
    ];

    res.json({ routes });
});

// Health check
app.get('/health', (req, res) => {
    res.json({
        status: 'healthy',
        vehicles: activeVehicles.length,
        congestion: congestionScore,
        historyEntries: vehicleHistory.length
    });
});

// Store historical data every 5 seconds
setInterval(() => {
    if (activeVehicles.length > 0) {
        const speeds = activeVehicles.map(v => v.speed || 0);
        const avgSpeed = speeds.reduce((a, b) => a + b, 0) / speeds.length;

        const historyEntry = {
            timestamp: Date.now(),
            vehicleCount: activeVehicles.length,
            avgSpeed: avgSpeed,
            minSpeed: Math.min(...speeds),
            maxSpeed: Math.max(...speeds),
            congestion: congestionScore
        };

        vehicleHistory.push(historyEntry);

        // Keep only last MAX_HISTORY_ENTRIES
        if (vehicleHistory.length > MAX_HISTORY_ENTRIES) {
            vehicleHistory = vehicleHistory.slice(-MAX_HISTORY_ENTRIES);
        }

        // Store congestion history
        congestionHistory.push({
            timestamp: Date.now(),
            score: congestionScore,
            vehicleCount: activeVehicles.length
        });

        if (congestionHistory.length > MAX_HISTORY_ENTRIES) {
            congestionHistory = congestionHistory.slice(-MAX_HISTORY_ENTRIES);
        }
    }
}, 5000); // Every 5 seconds

// Cleanup old vehicles (remove vehicles not updated in 30 seconds)
setInterval(() => {
    const now = Date.now();
    const timeout = 30000; // 30 seconds

    activeVehicles = activeVehicles.filter(vehicle => {
        const lastUpdate = vehicle.timestamp || now;
        return (now - lastUpdate) < timeout;
    });
}, 10000); // Check every 10 seconds

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
    console.log('🚀 SmartMove Backend Server');
    console.log(`📡 Server running on port ${PORT}`);
    console.log(`🔌 Socket.IO ready for connections`);
    console.log(`🌐 CORS enabled for all origins`);
    console.log(`📊 Historical data tracking enabled`);
});

module.exports = { app, io };

