const express = require('express');
const { body } = require('express-validator');
const authController = require('../controllers/authController');
const { verifyToken } = require('../middleware/authMiddleware');
const { validateRequest } = require('../middleware/validateMiddleware');

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Auth
 *   description: Autentikasi pengguna (Register, Login, Refresh Token, Me)
 */

/**
 * @swagger
 * /api/auth/register:
 *   post:
 *     summary: Registrasi akun pengguna baru
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [nama, email, password]
 *             properties:
 *               nama:
 *                 type: string
 *                 example: Budi Santoso
 *               email:
 *                 type: string
 *                 format: email
 *                 example: budi@stepvibe.id
 *               password:
 *                 type: string
 *                 minLength: 8
 *                 example: password123
 *               role:
 *                 type: string
 *                 enum: [user, admin]
 *                 default: user
 *               tinggi_badan:
 *                 type: number
 *                 example: 170
 *               berat_badan:
 *                 type: number
 *                 example: 65
 *     responses:
 *       201:
 *         description: Registrasi berhasil
 *       400:
 *         description: Validasi input gagal
 *       409:
 *         description: Email sudah terdaftar
 */
router.post(
  '/register',
  [
    body('nama').trim().isLength({ min: 3 }).withMessage('Nama minimal 3 karakter.'),
    body('email').trim().isEmail().withMessage('Format email tidak valid.'),
    body('password').isLength({ min: 8 }).withMessage('Password minimal 8 karakter.'),
    validateRequest,
  ],
  authController.register
);

/**
 * @swagger
 * /api/auth/login:
 *   post:
 *     summary: Login untuk mendapatkan JWT access token dan refresh token
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password]
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 example: user@stepvibe.id
 *               password:
 *                 type: string
 *                 example: password123
 *     responses:
 *       200:
 *         description: Login berhasil
 *       401:
 *         description: Email atau password salah
 */
router.post(
  '/login',
  [
    body('email').trim().isEmail().withMessage('Format email tidak valid.'),
    body('password').notEmpty().withMessage('Password wajib diisi.'),
    validateRequest,
  ],
  authController.login
);

/**
 * @swagger
 * /api/auth/refresh:
 *   post:
 *     summary: Memperbarui access token menggunakan refresh token
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [refresh_token]
 *             properties:
 *               refresh_token:
 *                 type: string
 *     responses:
 *       200:
 *         description: Token berhasil diperbarui
 *       401:
 *         description: Refresh token tidak ditemukan
 *       403:
 *         description: Refresh token tidak valid
 */
router.post('/refresh', authController.refresh);

/**
 * @swagger
 * /api/auth/me:
 *   get:
 *     summary: Mengambil data akun yang sedang login
 *     tags: [Auth]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Data user berhasil diambil
 *       401:
 *         description: Unauthorized
 */
router.get('/me', verifyToken, authController.me);

module.exports = router;
