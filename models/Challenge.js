const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const Challenge = sequelize.define(
  'Challenge',
  {
    id_challenge: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    created_by: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    judul: {
      type: DataTypes.STRING(150),
      allowNull: false,
    },
    deskripsi: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    target_langkah: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: {
        min: 1000,
      },
    },
    tanggal_mulai: {
      type: DataTypes.DATEONLY,
      allowNull: false,
    },
    tanggal_selesai: {
      type: DataTypes.DATEONLY,
      allowNull: false,
    },
    status: {
      type: DataTypes.ENUM('active', 'upcoming', 'completed'),
      allowNull: false,
      defaultValue: 'active',
    },
  },
  {
    tableName: 'challenges',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
  }
);

module.exports = Challenge;
