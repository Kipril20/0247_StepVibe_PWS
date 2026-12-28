const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const ChallengeParticipant = sequelize.define(
  'ChallengeParticipant',
  {
    id_participant: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    id_user: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    id_challenge: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    progress_langkah: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
    joined_at: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
  },
  {
    tableName: 'challenge_participants',
    timestamps: false,
    indexes: [
      {
        unique: true,
        fields: ['id_user', 'id_challenge'],
      },
    ],
  }
);

module.exports = ChallengeParticipant;
