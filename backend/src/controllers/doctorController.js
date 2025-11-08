const DoctorProfile = require('../models/DoctorProfile');
const User = require('../models/User');

class DoctorController {
  async getAllDoctors(req, res) {
    try {
      const doctors = await DoctorProfile.findAll({
        include: [{
          model: User,
          attributes: ['id', 'firstName', 'lastName', 'email', 'isActive']
        }]
      });

      res.json({
        success: true,
        data: doctors
      });
    } catch (error) {
      console.error('Get doctors error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }

  async getAvailableDoctors(req, res) {
    try {
      const doctors = await User.findAll({
        where: { 
          role: 'doctor',
          isActive: true 
        },
        include: [{
          model: DoctorProfile,
          attributes: ['specialization', 'department', 'consultationFee']
        }],
        attributes: ['id', 'firstName', 'lastName', 'email']
      });

      res.json({
        success: true,
        data: doctors
      });
    } catch (error) {
      console.error('Get available doctors error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }
}

module.exports = new DoctorController();