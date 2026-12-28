const { Op } = require('sequelize');
const { Challenge, ChallengeParticipant, User } = require('../models');

const getChallenges = async (req, res, next) => {
  try {
    const { q = '', status = '' } = req.query;
    const where = {};

    if (q) {
      where[Op.or] = [
        { judul: { [Op.iLike]: `%${q}%` } },
        { deskripsi: { [Op.iLike]: `%${q}%` } },
      ];
    }
    if (status && ['active', 'upcoming', 'completed'].includes(status)) {
      where.status = status;
    }

    const challenges = await Challenge.findAll({
      where,
      include: [
        {
          model: User,
          as: 'creator',
          attributes: ['id_user', 'nama'],
        },
      ],
      order: [['tanggal_mulai', 'DESC']],
    });

    return res.json({ success: true, data: challenges });
  } catch (err) {
    return next(err);
  }
};

const getChallengeById = async (req, res, next) => {
  try {
    const challenge = await Challenge.findByPk(req.params.id, {
      include: [
        {
          model: User,
          as: 'participants',
          attributes: ['id_user', 'nama'],
          through: { attributes: ['progress_langkah', 'joined_at'] },
        },
      ],
    });
    if (!challenge) {
      return res.status(404).json({ success: false, message: 'Challenge tidak ditemukan.' });
    }
    return res.json({ success: true, data: challenge });
  } catch (err) {
    return next(err);
  }
};

const createChallenge = async (req, res, next) => {
  try {
    const { judul, deskripsi, target_langkah, tanggal_mulai, tanggal_selesai, status = 'active' } = req.body;
    const challenge = await Challenge.create({
      created_by: req.user.id_user,
      judul: judul.trim(),
      deskripsi: deskripsi.trim(),
      target_langkah: Number(target_langkah),
      tanggal_mulai,
      tanggal_selesai,
      status,
    });

    return res.status(201).json({
      success: true,
      message: 'Challenge berhasil dibuat.',
      data: challenge,
    });
  } catch (err) {
    return next(err);
  }
};

const updateChallenge = async (req, res, next) => {
  try {
    const challenge = await Challenge.findByPk(req.params.id);
    if (!challenge) {
      return res.status(404).json({ success: false, message: 'Challenge tidak ditemukan.' });
    }

    const { judul, deskripsi, target_langkah, tanggal_mulai, tanggal_selesai, status } = req.body;
    await challenge.update({
      judul: judul ? judul.trim() : challenge.judul,
      deskripsi: deskripsi ? deskripsi.trim() : challenge.deskripsi,
      target_langkah: target_langkah !== undefined ? Number(target_langkah) : challenge.target_langkah,
      tanggal_mulai: tanggal_mulai || challenge.tanggal_mulai,
      tanggal_selesai: tanggal_selesai || challenge.tanggal_selesai,
      status: status || challenge.status,
    });

    return res.json({
      success: true,
      message: 'Challenge berhasil diperbarui.',
      data: challenge,
    });
  } catch (err) {
    return next(err);
  }
};

const deleteChallenge = async (req, res, next) => {
  try {
    const deletedCount = await Challenge.destroy({
      where: { id_challenge: req.params.id },
    });
    if (deletedCount === 0) {
      return res.status(404).json({ success: false, message: 'Challenge tidak ditemukan.' });
    }
    return res.json({ success: true, message: 'Challenge berhasil dihapus.' });
  } catch (err) {
    return next(err);
  }
};

const joinChallenge = async (req, res, next) => {
  try {
    const challenge = await Challenge.findByPk(req.params.id);
    if (!challenge) {
      return res.status(404).json({ success: false, message: 'Challenge tidak ditemukan.' });
    }

    const [participant, created] = await ChallengeParticipant.findOrCreate({
      where: { id_user: req.user.id_user, id_challenge: challenge.id_challenge },
      defaults: { progress_langkah: 0, joined_at: new Date() },
    });

    if (!created) {
      return res.status(409).json({
        success: false,
        message: 'Anda sudah bergabung dalam challenge ini.',
      });
    }

    return res.status(201).json({
      success: true,
      message: 'Berhasil bergabung ke challenge.',
      data: participant,
    });
  } catch (err) {
    return next(err);
  }
};

const updateChallengeProgress = async (req, res, next) => {
  try {
    const { progress_langkah } = req.body;
    const participant = await ChallengeParticipant.findOne({
      where: { id_user: req.user.id_user, id_challenge: req.params.id },
    });
    if (!participant) {
      return res.status(404).json({
        success: false,
        message: 'Anda belum bergabung dalam challenge ini.',
      });
    }

    await participant.update({ progress_langkah: Number(progress_langkah) });
    return res.json({
      success: true,
      message: 'Progress challenge diperbarui.',
      data: participant,
    });
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  getChallenges,
  getChallengeById,
  createChallenge,
  updateChallenge,
  deleteChallenge,
  joinChallenge,
  updateChallengeProgress,
};
