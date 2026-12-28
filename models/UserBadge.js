const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const UserBadge = sequelize.define(
  'UserBadge',
  {
    id_user_badge: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    id_user: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    id_badge: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    achieved_at: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
  },
  {
    tableName: 'user_badges',
    timestamps: false,
    indexes: [
      {
        unique: true,
        fields: ['id_user', 'id_badge'],
      },
    ],
  }
);

module.exports = UserBadge;
