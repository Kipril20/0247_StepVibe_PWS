const { Op } = require('sequelize');
const { AchievementBadge, UserBadge, StepLog } = require('../models');

const getBadges = async (req, res, next) => {
  try {
    const { q = '' } = req.query;
    const where = {};

    if (q) {
      where[Op.or] = [
        { nama_badge: { [Op.iLike]: `%${q}%` } },
        { deskripsi: { [Op.iLike]: `%${q}%` } },
      ];
    }

    const badges = await AchievementBadge.findAll({
      where,
      order: [['syarat_langkah', 'ASC']],
    });

    const userBadges = await UserBadge.findAll({
      where: { id_user: req.user.id_user },
      attributes: ['id_badge', 'achieved_at'],
    });
    const earnedMap = new Map(userBadges.map((ub) => [ub.id_badge, ub.achieved_at]));

    const result = badges.map((badge) => {
      const plain = badge.toJSON();
      return {
        ...plain,
        earned_by_user: earnedMap.has(plain.id_badge),
        achieved_at: earnedMap.get(plain.id_badge) || null,
      };
    });

    return res.json({ success: true, data: result });
  } catch (err) {
    return next(err);
  }
};

const getBadgeById = async (req, res, next) => {
  try {
    const badge = await AchievementBadge.findByPk(req.params.id);
    if (!badge) {
      return res.status(404).json({ success: false, message: 'Lencana tidak ditemukan.' });
    }
    return res.json({ success: true, data: badge });
  } catch (err) {
    return next(err);
  }
};

const createBadge = async (req, res, next) => {
  try {
    const { nama_badge, deskripsi, syarat_langkah } = req.body;
    const badge = await AchievementBadge.create({
      id_user: req.user.id_user,
      nama_badge: nama_badge.trim(),
      deskripsi: deskripsi.trim(),
      syarat_langkah: Number(syarat_langkah),
      status_tercapai: false,
    });

    return res.status(201).json({
      success: true,
      message: 'Lencana berhasil ditambahkan.',
      data: badge,
    });
  } catch (err) {
    return next(err);
  }
};

const updateBadge = async (req, res, next) => {
  try {
    const { nama_badge, deskripsi, syarat_langkah, status_tercapai = false } = req.body;
    const badge = await AchievementBadge.findByPk(req.params.id);
    if (!badge) {
      return res.status(404).json({ success: false, message: 'Lencana tidak ditemukan.' });
    }

    await badge.update({
      nama_badge: nama_badge ? nama_badge.trim() : badge.nama_badge,
      deskripsi: deskripsi ? deskripsi.trim() : badge.deskripsi,
      syarat_langkah: syarat_langkah !== undefined ? Number(syarat_langkah) : badge.syarat_langkah,
      status_tercapai: Boolean(status_tercapai),
    });

    return res.json({
      success: true,
      message: 'Lencana diperbarui.',
      data: badge,
    });
  } catch (err) {
    return next(err);
  }
};

const deleteBadge = async (req, res, next) => {
  try {
    const deletedCount = await AchievementBadge.destroy({
      where: { id_badge: req.params.id },
    });
    if (deletedCount === 0) {
      return res.status(404).json({ success: false, message: 'Lencana tidak ditemukan.' });
    }
    return res.json({ success: true, message: 'Lencana dihapus.' });
  } catch (err) {
    return next(err);
  }
};

const claimBadge = async (req, res, next) => {
  try {
    const badge = await AchievementBadge.findByPk(req.params.id);
    if (!badge) {
      return res.status(404).json({ success: false, message: 'Lencana tidak ditemukan.' });
    }

    const totalSteps = (await StepLog.sum('jumlah_langkah', { where: { id_user: req.user.id_user } })) || 0;
    if (totalSteps < badge.syarat_langkah) {
      return res.status(400).json({
        success: false,
        message: `Total langkah Anda (${totalSteps}) belum mencapai syarat (${badge.syarat_langkah}).`,
      });
    }

    const [userBadge, created] = await UserBadge.findOrCreate({
      where: { id_user: req.user.id_user, id_badge: badge.id_badge },
      defaults: { achieved_at: new Date() },
    });

    if (!created) {
      return res.status(409).json({
        success: false,
        message: 'Lencana ini sudah pernah Anda klaim.',
      });
    }

    return res.status(201).json({
      success: true,
      message: 'Selamat! Lencana berhasil diklaim.',
      data: userBadge,
    });
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  getBadges,
  getBadgeById,
  createBadge,
  updateBadge,
  deleteBadge,
  claimBadge,
};
