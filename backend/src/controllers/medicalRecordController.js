const MedicalRecord = require('../models/MedicalRecord');
const Patient = require('../models/Patient');
const User = require('../models/User');

class MedicalRecordController {
  async createMedicalRecord(req, res) {
    try {
      const { patientId, diagnosis, symptoms, prescription, notes, followUpDate } = req.body;

      const medicalRecord = await MedicalRecord.create({
        patientId,
        doctorId: req.user.userId,
        diagnosis,
        symptoms,
        prescription,
        notes,
        followUpDate: followUpDate || null
      });

      const populatedRecord = await MedicalRecord.findByPk(medicalRecord.id, {
        include: [
          {
            model: Patient,
            include: [{
              model: User,
              attributes: ['firstName', 'lastName']
            }]
          },
          {
            model: User,
            as: 'Doctor',
            attributes: ['firstName', 'lastName']
          }
        ]
      });

      res.status(201).json({
        success: true,
        message: 'Medical record created successfully',
        data: populatedRecord
      });
    } catch (error) {
      console.error('Create medical record error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }

  async getPatientMedicalRecords(req, res) {
    try {
      const { patientId } = req.params;

      const records = await MedicalRecord.findAll({
        where: { patientId },
        include: [
          {
            model: User,
            as: 'Doctor',
            attributes: ['firstName', 'lastName', 'email']
          }
        ],
        order: [['visitDate', 'DESC']]
      });

      res.json({
        success: true,
        data: records
      });
    } catch (error) {
      console.error('Get medical records error:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }
}

module.exports = new MedicalRecordController();