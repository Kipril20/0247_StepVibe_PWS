const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const AchievementBadge = sequelize.define(
  'AchievementBadge',
  {
    id_badge: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    id_user: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    nama_badge: {
      type: DataTypes.STRING(120),
      allowNull: false,
    },
    deskripsi: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    syarat_langkah: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: {
        min: 1,
      },
    },
    status_tercapai: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
  },
  {
    tableName: 'achievement_badges',
    timestamps: true,
    createdAt: 'created_at',
    updatedAt: 'updated_at',
  }
);

module.exports = AchievementBadge;
