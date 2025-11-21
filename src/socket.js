let io = null;


exports.initSocket = (server) => {
const { Server } = require('socket.io');
io = new Server(server, { cors: { origin: '*' } });


io.on('connection', (socket) => {
// client should join a room with their user id
socket.on('join', (userId) => {
socket.join(userId);
});


socket.on('disconnect', () => {});
});


return io;
};


exports.io = {
emit: (...args) => { if (io) io.emit(...args); },
to: (room) => ({ emit: (...args) => { if (io) io.to(room).emit(...args); } })
};