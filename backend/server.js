const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
require('dotenv').config();

const { connectDB } = require('./src/config/database');

// Import routes
const authRoutes = require('./src/routes/auth');
const patientRoutes = require('./src/routes/patients');
const appointmentRoutes = require('./src/routes/appointments'); // Add this line
const doctorRoutes = require('./src/routes/doctors');
const medicalRecordRoutes = require('./src/routes/medicalRecords');
const departmentRoutes = require('./src/routes/departments');
const doctorProfileRoutes = require('./src/routes/doctorProfiles');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Add request logging middleware
// app.use((req, res, next) => {
//   console.log('✅ Incoming request:', {
//     method: req.method,
//     url: req.originalUrl,
//     timestamp: new Date().toISOString(),
//     ip: req.ip
//   });
//   next();
// });

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/patients', patientRoutes);
app.use('/api/appointments', appointmentRoutes); // Add this line
app.use('/api/doctors', doctorRoutes);
app.use('/api/medical-records', medicalRecordRoutes);
app.use('/api/departments', departmentRoutes);
app.use('/api/doctor-profiles', doctorProfileRoutes);
console.log('okk11');
// Health check
app.get('/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    service: 'Hospital Management System',
    timestamp: new Date().toISOString(),
    routes: [
      '/api/auth',
      '/api/patients', 
      '/api/appointments',
      '/api/doctors',
      '/api/medical-records',
      '/api/departments'
    ]
  });
});

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    message: 'Hospital Management System API',
    version: '1.0.0',
    endpoints: {
      auth: '/api/auth',
      patients: '/api/patients',
      appointments: '/api/appointments' // Add this
    }
  });
});

// Error handling middleware
app.use((error, req, res, next) => {
  console.error(error.stack);
  res.status(500).json({
    success: false,
    message: 'Something went wrong!'
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found',
    requestedUrl: req.originalUrl,
    availableRoutes: ['/api/auth', '/api/patients', '/api/appointments']
  });
});

// Start server
const startServer = async () => {
  try {
    await connectDB();
    app.listen(PORT, () => {
      console.log(`🚀 Hospital Management System running on port ${PORT}`);
      console.log(`📍 Health check: http://localhost:${PORT}/health`);
      console.log(`🔑 Auth API: http://localhost:${PORT}/api/auth`);
      console.log(`👥 Patients API: http://localhost:${PORT}/api/patients`);
      console.log(`📅 Appointments API: http://localhost:${PORT}/api/appointments`); // Add this
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
};

startServer();