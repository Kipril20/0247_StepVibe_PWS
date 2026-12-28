const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const StepLog = sequelize.define(
  'StepLog',
  {
    id_log: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    id_user: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    tanggal: {
      type: DataTypes.DATEONLY,
      allowNull: false,
    },
    jumlah_langkah: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: {
        min: 1,
        max: 100000,
      },
    },
    jarak_km: {
      type: DataTypes.FLOAT,
      allowNull: false,
    },
    kalori_terbakar: {
      type: DataTypes.FLOAT,
      allowNull: false,
    },
    catatan: {
      type: DataTypes.TEXT,
      allowNull: true,
      defaultValue: '',
    },
  },
  {
    tableName: 'step_logs',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
  }
);

module.exports = StepLog;
