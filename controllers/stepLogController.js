const { Op, fn, col } = require('sequelize');
const { StepLog, User } = require('../models');

const calculateMetrics = (steps, tinggiCm, beratKg) => {
  const strideMeters = ((Number(tinggiCm) || 165) * 0.415) / 100;
  const jarakKm = (steps * strideMeters) / 1000;
  const kalori = steps * ((Number(beratKg) || 60) * 0.00065);
  return {
    jarak_km: Number(jarakKm.toFixed(2)),
    kalori_terbakar: Number(kalori.toFixed(2)),
  };
};

const getStepLogs = async (req, res, next) => {
  try {
    const { q = '', tanggal = '', start_date = '', end_date = '' } = req.query;
    const where = { id_user: req.user.id_user };

    if (tanggal) {
      where.tanggal = tanggal;
    } else if (start_date && end_date) {
      where.tanggal = { [Op.between]: [start_date, end_date] };
    }

    if (q) {
      where[Op.or] = [{ catatan: { [Op.iLike]: `%${q}%` } }];
    }

    const logs = await StepLog.findAll({
      where,
      order: [
        ['tanggal', 'DESC'],
        ['id_log', 'DESC'],
      ],
    });

    return res.json({ success: true, data: logs });
  } catch (err) {
    return next(err);
  }
};

const getStepSummary = async (req, res, next) => {
  try {
    const user = await User.findByPk(req.user.id_user, {
      attributes: ['id_user', 'nama', 'target_langkah'],
    });

    const summary = await StepLog.findOne({
      where: { id_user: req.user.id_user },
      attributes: [
        [fn('COALESCE', fn('SUM', col('jumlah_langkah')), 0), 'total_langkah'],
        [fn('COALESCE', fn('SUM', col('jarak_km')), 0), 'total_jarak_km'],
        [fn('COALESCE', fn('SUM', col('kalori_terbakar')), 0), 'total_kalori'],
        [fn('COUNT', col('id_log')), 'total_catatan'],
      ],
      raw: true,
    });

    return res.json({
      success: true,
      data: {
        target_langkah_harian: user ? user.target_langkah : 10000,
        total_langkah: Number(summary.total_langkah) || 0,
        total_jarak_km: Number(Number(summary.total_jarak_km).toFixed(2)) || 0,
        total_kalori: Number(Number(summary.total_kalori).toFixed(2)) || 0,
        total_catatan: Number(summary.total_catatan) || 0,
      },
    });
  } catch (err) {
    return next(err);
  }
};

const getStepLogById = async (req, res, next) => {
  try {
    const log = await StepLog.findOne({
      where: { id_log: req.params.id, id_user: req.user.id_user },
    });
    if (!log) {
      return res.status(404).json({ success: false, message: 'Catatan langkah tidak ditemukan.' });
    }
    return res.json({ success: true, data: log });
  } catch (err) {
    return next(err);
  }
};

const createStepLog = async (req, res, next) => {
  try {
    const { tanggal, jumlah_langkah, catatan = '' } = req.body;
    const steps = parseInt(jumlah_langkah, 10);

    const user = await User.findByPk(req.user.id_user, {
      attributes: ['tinggi_badan', 'berat_badan'],
    });
    const metrics = calculateMetrics(steps, user?.tinggi_badan, user?.berat_badan);

    const log = await StepLog.create({
      id_user: req.user.id_user,
      tanggal,
      jumlah_langkah: steps,
      jarak_km: metrics.jarak_km,
      kalori_terbakar: metrics.kalori_terbakar,
      catatan,
    });

    return res.status(201).json({
      success: true,
      message: 'Catatan langkah ditambahkan.',
      data: log,
    });
  } catch (err) {
    return next(err);
  }
};

const updateStepLog = async (req, res, next) => {
  try {
    const { tanggal, jumlah_langkah, catatan = '' } = req.body;
    const steps = parseInt(jumlah_langkah, 10);

    const log = await StepLog.findOne({
      where: { id_log: req.params.id, id_user: req.user.id_user },
    });
    if (!log) {
      return res.status(404).json({ success: false, message: 'Catatan langkah tidak ditemukan.' });
    }

    const user = await User.findByPk(req.user.id_user, {
      attributes: ['tinggi_badan', 'berat_badan'],
    });
    const metrics = calculateMetrics(steps, user?.tinggi_badan, user?.berat_badan);

    await log.update({
      tanggal,
      jumlah_langkah: steps,
      jarak_km: metrics.jarak_km,
      kalori_terbakar: metrics.kalori_terbakar,
      catatan,
    });

    return res.json({
      success: true,
      message: 'Catatan langkah diperbarui.',
      data: log,
    });
  } catch (err) {
    return next(err);
  }
};

const deleteStepLog = async (req, res, next) => {
  try {
    const deletedCount = await StepLog.destroy({
      where: { id_log: req.params.id, id_user: req.user.id_user },
    });
    if (deletedCount === 0) {
      return res.status(404).json({ success: false, message: 'Catatan langkah tidak ditemukan.' });
    }
    return res.json({ success: true, message: 'Catatan langkah dihapus.' });
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  getStepLogs,
  getStepSummary,
  getStepLogById,
  createStepLog,
  updateStepLog,
  deleteStepLog,
};
