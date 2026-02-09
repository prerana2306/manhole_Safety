const express = require('express');
const http = require('http');
const { Server } = require("socket.io");
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const app = express();
const server = http.createServer(app);
const io = new Server(server, {
    cors: {
        origin: "*", // Allow all origins for simplicity in dev
        methods: ["GET", "POST"]
    }
});
const PORT = process.env.PORT || 5000;
const DB_PATH = path.join(__dirname, 'data', 'db.json');
app.use(cors());
app.use(express.json());
// Serve Static Frontend (Production Ready)
const staticPath = path.resolve(__dirname, '../client/dist');
console.log(`Serving static files from: ${staticPath}`);
app.use(express.static(staticPath));
// --- Helper Functions ---
const readDB = () => {
    try {
        const data = fs.readFileSync(DB_PATH, 'utf8');
        return JSON.parse(data);
    } catch (err) {
        console.error("Error reading DB:", err);
        return { users: [], workers: [], sessions: [] };
    }
};
const writeDB = (data) => {
    try {
        fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));
        return true;
    } catch (err) {
        console.error("Error writing DB:", err);
        return false;
    }
};
// --- REST APIs ---
// Login
app.post('/api/login', (req, res) => {
    const { username, password } = req.body;
    // Safety check
    if (!username || !password) {
        return res.status(400).json({ success: false, message: "Username and password required" });
    }
    const db = readDB();
    // Case-insensitive username match, precise password match (but trimmed)
    const user = db.users.find(u =>
        u.username.toLowerCase() === username.trim().toLowerCase() &&
        u.password === password.trim()
    );
    if (user) {
        res.json({ success: true, user: { id: user.id, username: user.username, role: user.role } });
    } else {
        console.log(`Failed login attempt for: ${username}`);
        res.status(401).json({ success: false, message: "Invalid credentials" });
    }
});
// Get Workers
app.get('/api/workers', (req, res) => {
    const db = readDB();
    res.json(db.workers || []);
});
// Get Specific Worker
app.get('/api/workers/:id', (req, res) => {
    const db = readDB();
    const worker = db.workers.find(w => w.id.toUpperCase() === req.params.id.toUpperCase());
    if (worker) res.json(worker);
    else res.status(404).json({ message: "Worker not found" });
});
// Get Session History
app.get('/api/history', (req, res) => {
    const db = readDB();
    res.json(db.sessions || []);
});
// Start Session
app.post('/api/session/start', (req, res) => {
    // In a real app, we'd create a session ID here. 
    // For now, client drives the session start, we just acknowledge.
    res.json({ success: true, message: "Session monitored" });
});
// End Session (Save Report)
app.post('/api/session/end', (req, res) => {
    const sessionData = req.body; // Expects complete report data
    const db = readDB();
    // Add timestamp if missing
    if (!sessionData.timestamp) sessionData.timestamp = new Date().toISOString();
    db.sessions.unshift(sessionData); // Add to top
    writeDB(db);
    res.json({ success: true, message: "Report saved" });
});
// Debug Route to check files on Render
app.get('/api/debug', (req, res) => {
    try {
        const distExists = fs.existsSync(staticPath);
        const files = distExists ? fs.readdirSync(staticPath) : [];
        res.json({
            cwd: process.cwd(),
            dirname: __dirname,
            staticPath: staticPath,
            distExists: distExists,
            files: files
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});
// --- SIMULATION LOGIC ---
let activeSession = false;
let currentWorkerId = null;
// Default safe values
let simulationState = {
    gasLevel: 0, // ppm
    heartRate: 75, // bpm
    motion: true, // true = moving, false = no movement
    battery: 100, // %
    temperature: 28, // Celsius
    emergencyTriggered: false,
    signalStrength: 100, // 0-100%
    lastComms: new Date().toISOString()
};
// Simulation Loop
setInterval(() => {
    // Always run simulation to prevent state stagnation
    // Simulate Gas Fluctuation
    const gasChange = Math.floor(Math.random() * 5) - 2;
    simulationState.gasLevel = Math.max(0, simulationState.gasLevel + gasChange);
    // Auto-normalize if too high (unless emergency)
    if (simulationState.gasLevel > 50 && Math.random() > 0.8) simulationState.gasLevel -= 5;
    // Simulate Heart Rate
    const hrChange = Math.floor(Math.random() * 5) - 2;
    simulationState.heartRate = Math.max(50, Math.min(180, simulationState.heartRate + hrChange));
    // Simulate Motion (90% chance moving)
    simulationState.motion = Math.random() > 0.1;
    // Simulate Signal Fluctuation
    const signalChange = Math.floor(Math.random() * 10) - 5;
    simulationState.signalStrength = Math.max(0, Math.min(100, simulationState.signalStrength + signalChange));
    simulationState.lastComms = new Date().toISOString();
    // Emit Update to all connected clients
    io.emit('sensor-update', simulationState);
}, 2000);
// --- Socket.io ---
io.on('connection', (socket) => {
    console.log('Client connected:', socket.id);
    // Initial state
    socket.emit('sensor-update', simulationState);
    // Client starts monitoring
    socket.on('start-monitoring', (workerId) => {
        console.log(`Started monitoring worker ${workerId}`);
        activeSession = true;
        currentWorkerId = workerId;
        // Reset state for new session
        simulationState = {
            gasLevel: 10,
            heartRate: 75,
            motion: true,
            battery: 98,
            temperature: 30,
            emergencyTriggered: false,
            signalStrength: 100,
            lastComms: new Date().toISOString()
        };
        io.emit('session-started', { workerId });
    });
    // Client stops monitoring
    socket.on('stop-monitoring', () => {
        console.log('Stopped monitoring');
        activeSession = false;
        currentWorkerId = null;
        io.emit('session-stopped');
    });
    // Trigger Emergency (Manual or Simulated from Client Debugger)
    socket.on('trigger-emergency', (type) => {
        console.log(`Emergency Triggered: ${type}`);
        simulationState.emergencyTriggered = true;
        // Adjust values to match emergency type
        if (type === 'GAS') simulationState.gasLevel = 150; // High gas
        if (type === 'HEART') simulationState.heartRate = 160; // High HR
        if (type === 'MOTION') simulationState.motion = false; // No motion
        io.emit('emergency-alert', { type, state: simulationState });
    });
    // Reset Emergency
    socket.on('reset-emergency', () => {
        simulationState.emergencyTriggered = false;
        simulationState.gasLevel = 10;
        simulationState.heartRate = 80;
        simulationState.motion = true;
        io.emit('sensor-update', simulationState);
    });
    socket.on('disconnect', () => {
        console.log('Client disconnected:', socket.id);
    });
});
// Fallback to React index.html for any unknown routes (SPA support)
app.use((req, res, next) => {
    if (req.method === 'GET' && !req.path.startsWith('/api')) {
        return res.sendFile(path.join(staticPath, 'index.html'));
    }
    next();
});
server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
