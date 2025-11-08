const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');
const User = require('./User');
const Patient = require('./Patient');

const Appointment = sequelize.define('Appointment', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  patientId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'patients',
      key: 'id'
    }
  },
  doctorId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id'
    }
  },
  appointmentDate: {
    type: DataTypes.DATE,
    allowNull: false
  },
  duration: {
    type: DataTypes.INTEGER,
    defaultValue: 30, // minutes
    allowNull: false
  },
  status: {
    type: DataTypes.ENUM('scheduled', 'confirmed', 'completed', 'cancelled', 'no_show'),
    defaultValue: 'scheduled'
  },
  type: {
    type: DataTypes.ENUM('consultation', 'follow_up', 'checkup', 'emergency'),
    defaultValue: 'consultation'
  },
  reason: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  reason: {
    type: DataTypes.TEXT,
    allowNull: true
  }
}, {
  tableName: 'appointments',
  timestamps: true
});

// Associations
Appointment.belongsTo(Patient, { foreignKey: 'patientId' });
Appointment.belongsTo(User, { foreignKey: 'doctorId', as: 'Doctor' });
Patient.hasMany(Appointment, { foreignKey: 'patientId' });
User.hasMany(Appointment, { foreignKey: 'doctorId', as: 'DoctorAppointments' });

module.exports = Appointment;