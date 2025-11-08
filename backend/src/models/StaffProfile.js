const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');
const User = require('./User');

const StaffProfile = sequelize.define('StaffProfile', {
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
  department: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  position: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  employeeId: {
    type: DataTypes.STRING(50),
    unique: true,
    allowNull: true
  },
  hireDate: {
    type: DataTypes.DATE,
    allowNull: true
  }
}, {
  tableName: 'staff_profiles',
  timestamps: true
});

StaffProfile.belongsTo(User, { foreignKey: 'userId' });
User.hasOne(StaffProfile, { foreignKey: 'userId' });

module.exports = StaffProfile;