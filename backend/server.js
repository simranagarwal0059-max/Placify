require('dotenv').config();
const path = require('path');
const http = require('http');
const express = require('express');
const cookieParser = require('cookie-parser');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const xss = require('xss-clean');
const { Server } = require('socket.io');
const connectDB = require('./src/config/db');
const { errorHandler, notFound } = require('./src/middleware/error.middleware');
const { mongoSanitize } = require('./src/utils/sanitize');
const { apiLimiter } = require('./src/middleware/rateLimiter.middleware');
const apiRoutes = require('./src/routes');
const { initSocketServer } = require('./src/utils/socket');

const REQUIRED_ENV_VARS = ['JWT_SECRET', 'JWT_REFRESH_SECRET', 'MONGO_URI'];
const missingEnvVars = REQUIRED_ENV_VARS.filter((key) => !process.env[key]);
if (missingEnvVars.length) {
  console.error(`Missing required environment variable(s): ${missingEnvVars.join(', ')}. Refusing to start.`);
  process.exit(1);
}

const app = express();
const server = http.createServer(app);

connectDB();

app.set('trust proxy', 1);
app.use(helmet());
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true,
}));
app.use(express.json({ limit: '12mb' }));
app.use(express.urlencoded({ extended: true, limit: '12mb' }));
app.use(cookieParser());
app.use(xss());
app.use(mongoSanitize());
app.use(morgan('dev'));
app.use('/api', apiLimiter);

app.use('/api', apiRoutes);

if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, 'public')));
  app.get('*', (req, res) => res.sendFile(path.join(__dirname, 'public', 'index.html')));
}

app.use(notFound);
app.use(errorHandler);

const io = new Server(server, {
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    methods: ['GET', 'POST'],
    credentials: true,
  },
});

initSocketServer(io);
app.set('io', io);

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Backend server running on port ${PORT}`);
});
