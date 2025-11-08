const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');
const User = require('./User');

const DoctorProfile = sequelize.define('DoctorProfile', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  userId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    unique: true
  },
  specialization: {
    type: DataTypes.STRING(100),
    allowNull: false
  },
  department: {
    type: DataTypes.STRING(100),
    allowNull: false
  },
  licenseNumber: {
    type: DataTypes.STRING(50),
    unique: true,
    allowNull: false
  },
  qualification: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  experienceYears: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  consultationFee: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: true
  },
  bio: {
    type: DataTypes.TEXT,
    allowNull: true
  }
}, {
  tableName: 'doctor_profiles',
  timestamps: true
});

DoctorProfile.belongsTo(User, { foreignKey: 'userId' });
User.hasOne(DoctorProfile, { foreignKey: 'userId' });

module.exports = DoctorProfile;