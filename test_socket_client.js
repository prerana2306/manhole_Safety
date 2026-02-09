const { io } = require("socket.io-client");

console.log("Attempting to connect to http://localhost:5000...");
const socket = io("http://localhost:5000");

socket.on("connect", () => {
    console.log("Connected! ID:", socket.id);
    socket.emit("start-monitoring", "TEST-WORKER");
});

socket.on("sensor-update", (data) => {
    console.log("Received data:", data);
    // receiving one is enough to prove it works
    process.exit(0);
});

socket.on("connect_error", (err) => {
    console.error("Connection error:", err.message);
    process.exit(1);
});

// Timeout
setTimeout(() => {
    console.log("Timeout waiting for data.");
    process.exit(1);
}, 5000);
