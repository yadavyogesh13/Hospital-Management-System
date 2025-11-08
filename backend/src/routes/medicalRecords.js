const express = require('express');
const router = express.Router();
const medicalRecordController = require('../controllers/medicalRecordController');
const { authenticate, authorize } = require('../middleware/auth');

router.post('/', authenticate, authorize('doctor', 'admin'), medicalRecordController.createMedicalRecord);
router.get('/patient/:patientId', authenticate, medicalRecordController.getPatientMedicalRecords);

module.exports = router;