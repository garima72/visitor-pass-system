//  starts the Express server
const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const connectDB = require('./config/db');

const app = express();

// middlewares
app.use(cors());
app.use(express.json());

// photos are served from the uploads folder
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/users', require('./routes/userRoutes'));
app.use('/api/visitors', require('./routes/visitorRoutes'));
app.use('/api/appointments', require('./routes/appointmentRoutes'));
app.use('/api/passes', require('./routes/passRoutes'));
app.use('/api/checks', require('./routes/checkRoutes'));
app.use('/api/dashboard', require('./routes/dashboardRoutes'));

// test route
app.get('/', (req, res) => {
  res.send('Visitor Pass API is running');
});

// error handler (for multer errors like big file / wrong file type)
app.use(function (err, req, res, next) {
  res.status(400).json({ message: err.message });
});

const PORT = process.env.PORT || 5000;

connectDB().then(function () {
  app.listen(PORT, function () {
    console.log('Server running on http://localhost:' + PORT);
  });
});
