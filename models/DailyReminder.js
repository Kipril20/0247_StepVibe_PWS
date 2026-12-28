const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const DailyReminder = sequelize.define(
  'DailyReminder',
  {
    id_reminder: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    id_user: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    judul: {
      type: DataTypes.STRING(150),
      allowNull: false,
    },
    waktu_pengingat: {
      type: DataTypes.STRING(10),
      allowNull: false,
    },
    hari_aktif: {
      type: DataTypes.STRING(100),
      allowNull: false,
      defaultValue: 'Setiap Hari',
    },
    is_active: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
    },
  },
  {
    tableName: 'daily_reminders',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
  }
);

module.exports = DailyReminder;
