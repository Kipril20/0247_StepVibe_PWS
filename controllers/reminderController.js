const { Op } = require('sequelize');
const { DailyReminder } = require('../models');

const getReminders = async (req, res, next) => {
  try {
    const { q = '', is_active } = req.query;
    const where = { id_user: req.user.id_user };

    if (q) {
      where[Op.or] = [
        { judul: { [Op.iLike]: `%${q}%` } },
        { hari_aktif: { [Op.iLike]: `%${q}%` } },
      ];
    }

    if (is_active !== undefined && is_active !== '') {
      where.is_active = is_active === 'true' || is_active === '1';
    }

    const reminders = await DailyReminder.findAll({
      where,
      order: [['waktu_pengingat', 'ASC']],
    });

    return res.json({ success: true, data: reminders });
  } catch (err) {
    return next(err);
  }
};

const getReminderById = async (req, res, next) => {
  try {
    const reminder = await DailyReminder.findOne({
      where: { id_reminder: req.params.id, id_user: req.user.id_user },
    });
    if (!reminder) {
      return res.status(404).json({ success: false, message: 'Pengingat tidak ditemukan.' });
    }
    return res.json({ success: true, data: reminder });
  } catch (err) {
    return next(err);
  }
};

const createReminder = async (req, res, next) => {
  try {
    const { judul, waktu_pengingat, hari_aktif = 'Setiap Hari', is_active = true } = req.body;
    const reminder = await DailyReminder.create({
      id_user: req.user.id_user,
      judul: judul.trim(),
      waktu_pengingat,
      hari_aktif,
      is_active: Boolean(is_active),
    });

    return res.status(201).json({
      success: true,
      message: 'Pengingat ditambahkan.',
      data: reminder,
    });
  } catch (err) {
    return next(err);
  }
};

const updateReminder = async (req, res, next) => {
  try {
    const { judul, waktu_pengingat, hari_aktif = 'Setiap Hari', is_active = true } = req.body;
    const reminder = await DailyReminder.findOne({
      where: { id_reminder: req.params.id, id_user: req.user.id_user },
    });
    if (!reminder) {
      return res.status(404).json({ success: false, message: 'Pengingat tidak ditemukan.' });
    }

    await reminder.update({
      judul: judul ? judul.trim() : reminder.judul,
      waktu_pengingat: waktu_pengingat || reminder.waktu_pengingat,
      hari_aktif,
      is_active: Boolean(is_active),
    });

    return res.json({
      success: true,
      message: 'Pengingat diperbarui.',
      data: reminder,
    });
  } catch (err) {
    return next(err);
  }
};

const deleteReminder = async (req, res, next) => {
  try {
    const deletedCount = await DailyReminder.destroy({
      where: { id_reminder: req.params.id, id_user: req.user.id_user },
    });
    if (deletedCount === 0) {
      return res.status(404).json({ success: false, message: 'Pengingat tidak ditemukan.' });
    }
    return res.json({ success: true, message: 'Pengingat dihapus.' });
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  getReminders,
  getReminderById,
  createReminder,
  updateReminder,
  deleteReminder,
};
