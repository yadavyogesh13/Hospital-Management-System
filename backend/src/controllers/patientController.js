const Patient = require('../models/Patient');
const User = require('../models/User');

class PatientController {
  async getAllPatients(req, res) {
    try {
      const patients = await Patient.findAll({
        include: [{
          model: User,
          attributes: ['email', 'role', 'isActive']
        }]
      });

      res.json({
        success: true,
        data: patients
      });
    } catch (error) {
      console.error('Get patients error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }

  async getPatient(req, res) {
    try {
      const { id } = req.params;
      const patient = await Patient.findByPk(id, {
        include: [{
          model: User,
          attributes: ['email', 'role', 'isActive']
        }]
      });

      if (!patient) {
        return res.status(404).json({
          success: false,
          message: 'Patient not found'
        });
      }

      res.json({
        success: true,
        data: patient
      });
    } catch (error) {
      console.error('Get patient error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }

  async updatePatient(req, res) {
    try {
      const { id } = req.params;
      const updates = req.body;

      const patient = await Patient.findByPk(id);
      if (!patient) {
        return res.status(404).json({
          success: false,
          message: 'Patient not found'
        });
      }

      await patient.update(updates);

      res.json({
        success: true,
        message: 'Patient updated successfully',
        data: patient
      });
    } catch (error) {
      console.error('Update patient error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }
}

module.exports = new PatientController();