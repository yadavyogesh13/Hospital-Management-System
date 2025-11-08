const express = require('express');
const router = express.Router();
const appointmentController = require('../controllers/appointmentController');
const { authenticate, authorize } = require('../middleware/auth');
const { body, param } = require('express-validator');

// Validation rules
const createAppointmentValidation = [
  body('doctorId')
    .notEmpty()
    .withMessage('Doctor ID is required'),
  body('appointmentDate')
    .isISO8601()
    .withMessage('Valid appointment date is required'),
  body('duration')
    .optional()
    .isInt({ min: 15, max: 120 })
    .withMessage('Duration must be between 15 and 120 minutes'),
  body('type')
    .optional()
    .isIn(['consultation', 'follow_up', 'checkup', 'emergency'])
    .withMessage('Invalid appointment type')
];

// Routes
router.post('/', authenticate, createAppointmentValidation, appointmentController.createAppointment);

// Patient can view their own appointments
router.get('/my-appointments', authenticate, authorize('patient'), appointmentController.getPatientAppointments);

// Doctor can view their appointments
router.get('/doctor-appointments', authenticate, authorize('doctor'), appointmentController.getDoctorAppointments);

// Admin/Staff can view all appointments
router.get('/', authenticate, authorize('admin', 'staff'), appointmentController.getAllAppointments);

// Update appointment status
router.patch('/:id/status', authenticate, authorize('doctor', 'admin', 'staff'), 
  [
    param('id').isInt().withMessage('Invalid appointment ID'),
    body('status').isIn(['scheduled', 'confirmed', 'completed', 'cancelled', 'no_show']).withMessage('Invalid status')
  ],
  appointmentController.updateAppointmentStatus
);

// Cancel appointment
router.delete('/:id/cancel', authenticate, appointmentController.cancelAppointment);

module.exports = router;