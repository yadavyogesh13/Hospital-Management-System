const User = require('../models/User');
const Patient = require('../models/Patient');
const DoctorProfile = require('../models/DoctorProfile'); // Add this import
const StaffProfile = require('../models/StaffProfile'); // Add this import
const jwt = require('jsonwebtoken');
const { validationResult } = require('express-validator');

const generateToken = (payload) => {
  return jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
};

class AuthController {
  async register(req, res) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ 
          success: false, 
          errors: errors.array() 
        });
      }

      const { email, password, role, firstName, lastName, dateOfBirth, gender, phone, specialization, department, licenseNumber, qualification, position, employeeId } = req.body;

      // Debug: Log what we're receiving
      console.log('🔍 Registration attempt:', { email, role, firstName, lastName });

      const existingUser = await User.findOne({ where: { email } });
      if (existingUser) {
        return res.status(409).json({
          success: false,
          message: 'User already exists with this email'
        });
      }

      // Create user
      const user = await User.create({
        email,
        passwordHash: password,
        role,
        firstName, // Make sure your User model has these fields
        lastName   // Make sure your User model has these fields
      });

      console.log('✅ User created:', user.id, 'Role:', user.role);

      // Create profile based on role
      if (role === 'patient') {
        console.log('🎯 Creating patient record...');
        
        // Check if required patient fields are provided
        if (!dateOfBirth || !gender) {
          console.log('❌ Missing patient data:', { dateOfBirth, gender });
          return res.status(400).json({
            success: false,
            message: 'For patient registration, dateOfBirth and gender are required'
          });
        }

        try {
          const patient = await Patient.create({
            userId: user.id,
            firstName,
            lastName,
            dateOfBirth,
            gender,
            phone: phone || null
          });
          console.log('✅ Patient record created:', patient.id);
        } catch (patientError) {
          console.error('❌ Patient creation failed:', patientError.message);
          await User.destroy({ where: { id: user.id } });
          throw patientError;
        }
      } 
      else if (role === 'doctor') {
        console.log('🩺 Creating doctor profile...');
        
        // Check if required doctor fields are provided
        if (!specialization || !department || !licenseNumber) {
          console.log('❌ Missing doctor data:', { specialization, department, licenseNumber });
          return res.status(400).json({
            success: false,
            message: 'For doctor registration, specialization, department, and licenseNumber are required'
          });
        }

        try {
          const doctorProfile = await DoctorProfile.create({
            userId: user.id,
            specialization,
            department,
            licenseNumber,
            qualification: qualification || '',
            experienceYears: 0, // Default value
            consultationFee: 0, // Default value
            bio: '' // Default value
          });
          console.log('✅ Doctor profile created:', doctorProfile.id);
        } catch (doctorError) {
          console.error('❌ Doctor profile creation failed:', doctorError.message);
          await User.destroy({ where: { id: user.id } });
          throw doctorError;
        }
      }
      else if (role === 'staff') {
        console.log('👨‍💼 Creating staff profile...');
        
        try {
          const staffProfile = await StaffProfile.create({
            userId: user.id,
            department: department || '',
            position: position || '',
            employeeId: employeeId || null,
            hireDate: new Date()
          });
          console.log('✅ Staff profile created:', staffProfile.id);
        } catch (staffError) {
          console.error('❌ Staff profile creation failed:', staffError.message);
          await User.destroy({ where: { id: user.id } });
          throw staffError;
        }
      }
      else {
        console.log('⏭️  No additional profile created for role:', role);
      }

      const token = generateToken({
        userId: user.id,
        email: user.email,
        role: user.role
      });

      console.log('🎉 Registration completed successfully for:', email);
      
      res.status(201).json({
        success: true,
        message: 'User registered successfully',
        data: {
          user: user.toJSON(),
          token
        }
      });

    } catch (error) {
      console.error('💥 Registration error:', error.message);
      console.error('Error details:', error);
      
      // Handle specific Sequelize validation errors
      if (error.name === 'SequelizeValidationError') {
        const validationErrors = error.errors.map(err => ({
          field: err.path,
          message: err.message
        }));
        
        return res.status(400).json({
          success: false,
          message: 'Validation failed',
          errors: validationErrors
        });
      }

      // Handle unique constraint violations
      if (error.name === 'SequelizeUniqueConstraintError') {
        return res.status(409).json({
          success: false,
          message: 'User already exists with this email or license number'
        });
      }

      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }

  async login(req, res) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ 
          success: false, 
          errors: errors.array() 
        });
      }

      const { email, password } = req.body;

      const user = await User.findOne({ where: { email } });
      if (!user || !(await user.checkPassword(password))) {
        return res.status(401).json({
          success: false,
          message: 'Invalid email or password'
        });
      }

      if (!user.isActive) {
        return res.status(401).json({
          success: false,
          message: 'Account is deactivated'
        });
      }

      user.lastLogin = new Date();
      await user.save();

      const token = generateToken({
        userId: user.id,
        email: user.email,
        role: user.role
      });

      res.json({
        success: true,
        message: 'Login successful',
        data: {
          user: user.toJSON(),
          token
        }
      });

    } catch (error) {
      console.error('Login error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }

  async getProfile(req, res) {
    try {
      const user = await User.findByPk(req.user.userId);
      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User not found'
        });
      }

      let profile = user.toJSON();
      
      // Add role-specific details
      if (user.role === 'patient') {
        const patient = await Patient.findOne({ where: { userId: user.id } });
        if (patient) {
          profile.patientDetails = patient;
        }
      }
      else if (user.role === 'doctor') {
        const doctorProfile = await DoctorProfile.findOne({ where: { userId: user.id } });
        if (doctorProfile) {
          profile.doctorDetails = doctorProfile;
        }
      }
      else if (user.role === 'staff') {
        const staffProfile = await StaffProfile.findOne({ where: { userId: user.id } });
        if (staffProfile) {
          profile.staffDetails = staffProfile;
        }
      }

      res.json({
        success: true,
        data: {
          user: profile
        }
      });

    } catch (error) {
      console.error('Profile error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }
}

module.exports = new AuthController();