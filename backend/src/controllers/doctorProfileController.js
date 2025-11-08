const DoctorProfile = require('../models/DoctorProfile');
const User = require('../models/User');
const { validationResult } = require('express-validator');

class DoctorProfileController {
  // Get doctor's own profile
  async getMyProfile(req, res) {
    try {
      console.log('🩺 getMyProfile called for user:', req.user);
      
      const doctorProfile = await DoctorProfile.findOne({
        where: { userId: req.user.userId }, // Changed to userId
        include: [{
          model: User,
          attributes: ['id', 'email', 'firstName', 'lastName', 'isActive']
        }]
      });

      console.log('📊 Profile found:', doctorProfile);

      if (!doctorProfile) {
        return res.status(404).json({
          success: false,
          message: 'Doctor profile not found'
        });
      }

      res.json({
        success: true,
        data: doctorProfile
      });
    } catch (error) {
      console.error('Get doctor profile error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }

  // Update doctor profile
  async updateProfile(req, res) {
    try {
      console.log('🩺 updateProfile called with data:', req.body);
      
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ 
          success: false, 
          errors: errors.array() 
        });
      }

      const { specialization, department, qualification, experienceYears, consultationFee, bio } = req.body;

      const doctorProfile = await DoctorProfile.findOne({ 
        where: { userId: req.user.userId } // Changed to userId
      });

      if (!doctorProfile) {
        return res.status(404).json({
          success: false,
          message: 'Doctor profile not found'
        });
      }

      await doctorProfile.update({
        specialization,
        department,
        qualification,
        experienceYears,
        consultationFee,
        bio
      });

      const updatedProfile = await DoctorProfile.findOne({
        where: { userId: req.user.userId }, // Changed to userId
        include: [{
          model: User,
          attributes: ['id', 'email', 'firstName', 'lastName', 'isActive']
        }]
      });

      res.json({
        success: true,
        message: 'Profile updated successfully',
        data: updatedProfile
      });

    } catch (error) {
      console.error('Update doctor profile error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }

  // Get all doctors for patient view
  async getAllDoctors(req, res) {
    try {
      const doctors = await DoctorProfile.findAll({
        include: [{
          model: User,
          where: { isActive: true },
          attributes: ['id', 'firstName', 'lastName', 'email']
        }]
      });

      res.json({
        success: true,
        data: doctors
      });
    } catch (error) {
      console.error('Get all doctors error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }

  // Get doctor by ID
  async getDoctorById(req, res) {
    try {
      const { id } = req.params;

      const doctorProfile = await DoctorProfile.findOne({
        where: { userId: id }, // Changed to userId
        include: [{
          model: User,
          attributes: ['id', 'firstName', 'lastName', 'email', 'isActive']
        }]
      });

      if (!doctorProfile) {
        return res.status(404).json({
          success: false,
          message: 'Doctor not found'
        });
      }

      res.json({
        success: true,
        data: doctorProfile
      });
    } catch (error) {
      console.error('Get doctor by ID error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }
}

module.exports = new DoctorProfileController();