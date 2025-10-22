// server.js
const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

// Create the HTTP server
const server = http.createServer(app);

// Setup Socket.IO
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

// Temporary in-memory storage for messages
let messages = [];

// When a client connects
io.on("connection", (socket) => {
  console.log("New user connected:", socket.id);

  // Send all previous messages to the new user
  socket.emit("chatHistory", messages);

  // When a message is sent from a client
  socket.on("sendMessage", (data) => {
    const message = {
      id: Date.now(),
      username: data.username || "Anonymous",
      text: data.text,
      time: new Date().toLocaleTimeString(),
    };

    // Save and broadcast
    messages.push(message);
    io.emit("receiveMessage", message);
  });

  // Handle disconnect
  socket.on("disconnect", () => {
    console.log("User disconnected:", socket.id);
  });
});

// Default route for testing
app.get("/", (req, res) => {
  res.send("✅ Chat backend is running!");
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});