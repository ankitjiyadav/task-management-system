require('dotenv').config();

const express = require('express');
const http = require('http');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const { initSocket } = require('./src/socket');
const connectDB = require('./src/config/db');
const authRoutes = require('./src/routes/auth');
const userRoutes = require('./src/routes/users');
const taskRoutes = require('./src/routes/task');
const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./src/swagger');
const errorHandler = require('./src/middleware/errorHandler');


const app = express();
const server = http.createServer(app);

// connect socket.io
initSocket(server);

// middlewares
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

// routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/tasks', taskRoutes);

// swagger
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// error handler
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
require('dotenv').config();
console.log("JWT_SECRET Loaded:", process.env.JWT_SECRET);

connectDB()
.then(() => {
server.listen(PORT, () => {
console.log(`Server running on port ${PORT}`);
console.log(`Swagger UI: http://localhost:${PORT}/api-docs`);
});
})
.catch(err => {
console.error('Failed to start server:', err);
process.exit(1);
});
