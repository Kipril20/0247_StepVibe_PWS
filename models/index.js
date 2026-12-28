const { Sequelize } = require('sequelize');
const sequelize = require('../config/db');
const User = require('./User');
const StepLog = require('./StepLog');
const DailyReminder = require('./DailyReminder');
const AchievementBadge = require('./AchievementBadge');
const UserBadge = require('./UserBadge');
const Challenge = require('./Challenge');
const ChallengeParticipant = require('./ChallengeParticipant');

// One-to-Many: User -> StepLog
User.hasMany(StepLog, { foreignKey: 'id_user', as: 'step_logs', onDelete: 'CASCADE' });
StepLog.belongsTo(User, { foreignKey: 'id_user', as: 'user' });

// One-to-Many: User -> DailyReminder
User.hasMany(DailyReminder, { foreignKey: 'id_user', as: 'reminders', onDelete: 'CASCADE' });
DailyReminder.belongsTo(User, { foreignKey: 'id_user', as: 'user' });

// One-to-Many: User -> AchievementBadge (creator)
User.hasMany(AchievementBadge, { foreignKey: 'id_user', as: 'created_badges', onDelete: 'SET NULL' });
AchievementBadge.belongsTo(User, { foreignKey: 'id_user', as: 'creator' });

// Many-to-Many: User <-> AchievementBadge (through UserBadge)
User.belongsToMany(AchievementBadge, {
  through: UserBadge,
  foreignKey: 'id_user',
  otherKey: 'id_badge',
  as: 'earned_badges',
});
AchievementBadge.belongsToMany(User, {
  through: UserBadge,
  foreignKey: 'id_badge',
  otherKey: 'id_user',
  as: 'achievers',
});

// One-to-Many: User -> Challenge (creator)
User.hasMany(Challenge, { foreignKey: 'created_by', as: 'created_challenges', onDelete: 'SET NULL' });
Challenge.belongsTo(User, { foreignKey: 'created_by', as: 'creator' });

// Many-to-Many: User <-> Challenge (through ChallengeParticipant)
User.belongsToMany(Challenge, {
  through: ChallengeParticipant,
  foreignKey: 'id_user',
  otherKey: 'id_challenge',
  as: 'joined_challenges',
});
Challenge.belongsToMany(User, {
  through: ChallengeParticipant,
  foreignKey: 'id_challenge',
  otherKey: 'id_user',
  as: 'participants',
});

module.exports = {
  sequelize,
  Sequelize,
  User,
  StepLog,
  DailyReminder,
  AchievementBadge,
  UserBadge,
  Challenge,
  ChallengeParticipant,
};
