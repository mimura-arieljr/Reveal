const express = require('express');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

// Store story points for each room
const rooms = {};
const userNames = [];

io.on('connection', (socket) => {
    console.log('a user connected:', socket.id);

    // Join a room
    socket.on('joinRoom', (roomId) => {
        socket.join(roomId);
        if (!rooms[roomId]) {
            rooms[roomId] = { users: {}, revealed: false };
        }
        io.to(roomId).emit('updateRoom', rooms[roomId]);
    });

    // Submit story points
    socket.on('submitPoints', ({ roomId, userId, points }) => {
        if (rooms[roomId]) {
            rooms[roomId].users[userId] = points;
            io.to(roomId).emit('updateRoom', rooms[roomId]);
        }
    });

    // Reveal story points
    socket.on('revealPoints', (roomId) => {
        if (rooms[roomId]) {
            rooms[roomId].revealed = true;
            io.to(roomId).emit('updateRoom', rooms[roomId]);
        }
    });

    socket.on('resetEntries', (roomId) => {
        if (rooms[roomId]) {
            rooms[roomId] = { users: {}, revealed: false };
            io.to(roomId).emit('updateRoom', rooms[roomId]);
        }
    })

    // Handle disconnection
    socket.on('disconnect', () => {
        console.log('user disconnected:', socket.id);
    });
});

server.listen(3000, () => {
    console.log('Server is running on http://localhost:3000');
});

app.use(express.static('public'));