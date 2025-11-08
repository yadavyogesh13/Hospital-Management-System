const { body } = require('express-validator');

const registerValidation = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email'),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long'),
  body('role')
    .isIn(['patient', 'doctor', 'admin', 'staff'])
    .withMessage('Invalid role specified'),
  body('firstName')
    .notEmpty()
    .withMessage('First name is required'),
  body('lastName')
    .notEmpty()
    .withMessage('Last name is required'),
  body('dateOfBirth')
    .if(body('role').equals('patient'))
    .notEmpty()
    .isDate()
    .withMessage('Date of birth is required for patients'),
  body('gender')
    .if(body('role').equals('patient'))
    .notEmpty()
    .isIn(['male', 'female', 'other'])
    .withMessage('Gender is required for patients and must be male, female, or other')
];

const loginValidation = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email'),
  body('password')
    .notEmpty()
    .withMessage('Password is required')
];

module.exports = {
  registerValidation,
  loginValidation
};