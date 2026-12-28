const bcrypt = require('bcryptjs');
const { Op } = require('sequelize');
const { User, AchievementBadge, Challenge } = require('../models');

const getProfile = async (req, res, next) => {
  try {
    const user = await User.findByPk(req.user.id_user, {
      attributes: [
        'id_user',
        'nama',
        'email',
        'role',
        'tinggi_badan',
        'berat_badan',
        'target_langkah',
        'avatar_url',
        'created_at',
      ],
      include: [
        {
          model: AchievementBadge,
          as: 'earned_badges',
          attributes: ['id_badge', 'nama_badge', 'syarat_langkah'],
          through: { attributes: ['achieved_at'] },
        },
      ],
    });
    if (!user) {
      return res.status(404).json({ success: false, message: 'User tidak ditemukan.' });
    }
    return res.json({ success: true, data: user });
  } catch (err) {
    return next(err);
  }
};

const updateProfile = async (req, res, next) => {
  try {
    const { nama, tinggi_badan, berat_badan, target_langkah } = req.body;
    const user = await User.findByPk(req.user.id_user);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User tidak ditemukan.' });
    }

    await user.update({
      nama: nama.trim(),
      tinggi_badan: tinggi_badan !== undefined ? Number(tinggi_badan) : user.tinggi_badan,
      berat_badan: berat_badan !== undefined ? Number(berat_badan) : user.berat_badan,
      target_langkah: target_langkah !== undefined ? Number(target_langkah) : user.target_langkah,
    });

    return res.json({
      success: true,
      message: 'Profil berhasil diperbarui.',
      data: {
        id_user: user.id_user,
        nama: user.nama,
        email: user.email,
        role: user.role,
        tinggi_badan: user.tinggi_badan,
        berat_badan: user.berat_badan,
        target_langkah: user.target_langkah,
        avatar_url: user.avatar_url,
      },
    });
  } catch (err) {
    return next(err);
  }
};

const uploadProfileAvatar = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'File avatar wajib diunggah.' });
    }

    const user = await User.findByPk(req.user.id_user);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User tidak ditemukan.' });
    }

    const base64 = req.file.buffer.toString('base64');
    const dataUri = `data:${req.file.mimetype};base64,${base64}`;

    await user.update({ avatar_url: dataUri });

    return res.json({
      success: true,
      message: 'Avatar berhasil diperbarui.',
      data: { avatar_url: user.avatar_url },
    });
  } catch (err) {
    return next(err);
  }
};

// Admin CRUDS: GET /api/users?q=&role=
const getAllUsers = async (req, res, next) => {
  try {
    const { q = '', role = '' } = req.query;
    const where = {};

    if (q) {
      where[Op.or] = [
        { nama: { [Op.iLike]: `%${q}%` } },
        { email: { [Op.iLike]: `%${q}%` } },
      ];
    }
    if (role && ['user', 'admin'].includes(role)) {
      where.role = role;
    }

    const users = await User.findAll({
      where,
      attributes: { exclude: ['password_hash'] },
      order: [['id_user', 'ASC']],
    });

    return res.json({ success: true, data: users });
  } catch (err) {
    return next(err);
  }
};

const getUserById = async (req, res, next) => {
  try {
    const user = await User.findByPk(req.params.id, {
      attributes: { exclude: ['password_hash'] },
      include: [
        {
          model: AchievementBadge,
          as: 'earned_badges',
          attributes: ['id_badge', 'nama_badge'],
          through: { attributes: ['achieved_at'] },
        },
        {
          model: Challenge,
          as: 'joined_challenges',
          attributes: ['id_challenge', 'judul', 'target_langkah'],
          through: { attributes: ['progress_langkah', 'joined_at'] },
        },
      ],
    });
    if (!user) {
      return res.status(404).json({ success: false, message: 'User tidak ditemukan.' });
    }
    return res.json({ success: true, data: user });
  } catch (err) {
    return next(err);
  }
};

const createUser = async (req, res, next) => {
  try {
    const { nama, email, password, role = 'user', tinggi_badan = 165, berat_badan = 60, target_langkah = 10000 } = req.body;

    const existing = await User.findOne({ where: { email: email.trim().toLowerCase() } });
    if (existing) {
      return res.status(409).json({ success: false, message: 'Email sudah terdaftar.' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({
      nama: nama.trim(),
      email: email.trim().toLowerCase(),
      password_hash: passwordHash,
      role: role === 'admin' ? 'admin' : 'user',
      tinggi_badan: Number(tinggi_badan) || 165,
      berat_badan: Number(berat_badan) || 60,
      target_langkah: Number(target_langkah) || 10000,
    });

    return res.status(201).json({
      success: true,
      message: 'User berhasil dibuat.',
      data: {
        id_user: user.id_user,
        nama: user.nama,
        email: user.email,
        role: user.role,
        tinggi_badan: user.tinggi_badan,
        berat_badan: user.berat_badan,
        target_langkah: user.target_langkah,
      },
    });
  } catch (err) {
    return next(err);
  }
};

const updateUser = async (req, res, next) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User tidak ditemukan.' });
    }

    const { nama, role, tinggi_badan, berat_badan, target_langkah } = req.body;
    await user.update({
      nama: nama ? nama.trim() : user.nama,
      role: role && ['user', 'admin'].includes(role) ? role : user.role,
      tinggi_badan: tinggi_badan !== undefined ? Number(tinggi_badan) : user.tinggi_badan,
      berat_badan: berat_badan !== undefined ? Number(berat_badan) : user.berat_badan,
      target_langkah: target_langkah !== undefined ? Number(target_langkah) : user.target_langkah,
    });

    return res.json({
      success: true,
      message: 'User berhasil diperbarui.',
      data: {
        id_user: user.id_user,
        nama: user.nama,
        email: user.email,
        role: user.role,
        tinggi_badan: user.tinggi_badan,
        berat_badan: user.berat_badan,
        target_langkah: user.target_langkah,
      },
    });
  } catch (err) {
    return next(err);
  }
};

const deleteUser = async (req, res, next) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User tidak ditemukan.' });
    }
    await user.destroy();
    return res.json({ success: true, message: 'User berhasil dihapus.' });
  } catch (err) {
    return next(err);
  }
};

module.exports = {
  getProfile,
  updateProfile,
  uploadProfileAvatar,
  getAllUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
};
