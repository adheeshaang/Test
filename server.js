const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });

// Allow JSON and frontend files
app.use(cors());
app.use(express.json());
app.use(express.static('../frontend')); // Make sure frontend is sibling folder

// In-memory storage for bus locations
const buses = {};

// Driver sends location
app.post('/api/update-location', (req, res) => {
  const { id, lat, lng } = req.body;
  if (!id || !lat || !lng) return res.status(400).send({ error: 'id, lat, lng required' });

  buses[id] = { id, lat, lng, ts: Date.now() };
  io.emit('busUpdate', buses[id]); // Broadcast to all clients
  res.send({ ok: true });
});

// Get all bus positions (optional)
app.get('/api/positions', (req, res) => {
  res.json(Object.values(buses));
});

// Socket connection for live updates
io.on('connection', (socket) => {
  socket.emit('initial', Object.values(buses)); // Send current positions
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log('Server running on http://localhost:' + PORT));
