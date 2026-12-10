
// Main file - starts the Express server
const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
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
app.get('/api/health', (req, res) => {
  res.send('Visitor Pass API is running');
});

// ---- Deployment: serve the built React app (client/dist) from this server ----
// Only active after you run "npm run build" inside the client folder.
const clientBuild = path.join(__dirname, '..', 'client', 'dist');
if (fs.existsSync(clientBuild)) {
  app.use(express.static(clientBuild));
  // any other url (like /appointments) should open the React app
  app.get('*', function (req, res) {
    res.sendFile(path.join(clientBuild, 'index.html'));
  });
}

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
