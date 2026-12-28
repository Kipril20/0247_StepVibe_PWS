const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { User } = require('../models');

const generateTokens = (user) => {
  const payload = { id_user: user.id_user, email: user.email, role: user.role };
  const accessToken = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '1h' });
  const refreshToken = jwt.sign(payload, process.env.JWT_REFRESH_SECRET, { expiresIn: '7d' });
  return { accessToken, refreshToken };
};

const register = async (req, res, next) => {
  try {
    const { nama, email, password, role = 'user', tinggi_badan = 165, berat_badan = 60 } = req.body;

    const existing = await User.findOne({ where: { email: email.trim().toLowerCase() } });
    if (existing) {
      return res.status(409).json({ success: false, message: 'Email sudah terdaftar.' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const validRole = role === 'admin' ? 'admin' : 'user';

    const user = await User.create({
      nama: nama.trim(),
      email: email.trim().toLowerCase(),
      password_hash: passwordHash,
      role: validRole,
      tinggi_badan: Number(tinggi_badan) || 165,
      berat_badan: Number(berat_badan) || 60,
      target_langkah: 10000,
    });

    return res.status(201).json({
      success: true,
      message: 'Registrasi berhasil.',
      data: {
        id_user: user.id_user,
        nama: user.nama,
        email: user.email,
        role: user.role,
      },
    });
  } catch (err) {
    return next(err);
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ where: { email: (email || '').trim().toLowerCase() } });
    if (!user) {
      return res.status(401).json({ success: false, message: 'Email atau password salah.' });
    }

    const match = await bcrypt.compare(password, user.password_hash);
    if (!match) {
      return res.status(401).json({ success: false, message: 'Email atau password salah.' });
    }

    const tokens = generateTokens(user);
    return res.json({
      success: true,
      message: 'Login berhasil.',
      data: {
        access_token: tokens.accessToken,
        refresh_token: tokens.refreshToken,
        user: {
          id_user: user.id_user,
          nama: user.nama,
          email: user.email,
          role: user.role,
          tinggi_badan: Number(user.tinggi_badan),
          berat_badan: Number(user.berat_badan),
          target_langkah: user.target_langkah,
          avatar_url: user.avatar_url,
        },
      },
    });
  } catch (err) {
    return next(err);
  }
};

const refresh = async (req, res, next) => {
  const { refresh_token } = req.body;
  if (!refresh_token) {
    return res.status(401).json({ success: false, message: 'Refresh token tidak ditemukan.' });
  }

  try {
    const decoded = jwt.verify(refresh_token, process.env.JWT_REFRESH_SECRET);
    const user = await User.findByPk(decoded.id_user);
    if (!user) {
      return res.status(401).json({ success: false, message: 'User tidak ditemukan.' });
    }

    const tokens = generateTokens(user);
    return res.json({
      success: true,
      message: 'Token berhasil diperbarui.',
      data: {
        access_token: tokens.accessToken,
        refresh_token: tokens.refreshToken,
      },
    });
  } catch (err) {
    return res.status(403).json({ success: false, message: 'Refresh token tidak valid.' });
  }
};

const me = async (req, res, next) => {
  try {
    const user = await User.findByPk(req.user.id_user, {
      attributes: { exclude: ['password_hash'] },
    });
    if (!user) {
      return res.status(404).json({ success: false, message: 'User tidak ditemukan.' });
    }
    return res.json({ success: true, data: user });
  } catch (err) {
    return next(err);
  }
};

module.exports = { register, login, refresh, me };
