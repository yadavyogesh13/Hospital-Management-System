const express = require('express');
const router = express.Router();
const doctorProfileController = require('../controllers/doctorProfileController');
const { authenticate, authorize } = require('../middleware/auth');
const { body, param } = require('express-validator');

// Validation rules
const updateProfileValidation = [
  body('specialization')
    .notEmpty()
    .withMessage('Specialization is required'),
  body('department')
    .notEmpty()
    .withMessage('Department is required'),
  body('qualification')
    .optional()
    .notEmpty()
    .withMessage('Qualification cannot be empty'),
  body('experienceYears')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Experience years must be a positive number'),
  body('consultationFee')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Consultation fee must be a positive number')
];
console.log('inside route');
// Routes
router.get('/my-profile', authenticate, authorize('doctor'), doctorProfileController.getMyProfile);
router.put('/my-profile', authenticate, authorize('doctor'), updateProfileValidation, doctorProfileController.updateProfile);
router.get('/', authenticate, doctorProfileController.getAllDoctors);
router.get('/:id', authenticate, 
  [param('id').isInt({ min: 1 }).withMessage('Invalid doctor ID')],
  doctorProfileController.getDoctorById
);

module.exports = router;