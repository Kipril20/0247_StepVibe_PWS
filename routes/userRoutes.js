const express = require('express');
const { body } = require('express-validator');
const userController = require('../controllers/userController');
const { verifyToken } = require('../middleware/authMiddleware');
const { validateRequest } = require('../middleware/validateMiddleware');
const { uploadAvatar } = require('../middleware/uploadMiddleware');

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Profile
 *   description: Pengelolaan profil pengguna yang sedang login
 */

/**
 * @swagger
 * /api/profile:
 *   get:
 *     summary: Mengambil profil pengguna beserta lencana yang diraih
 *     tags: [Profile]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Profil berhasil diambil
 *       401:
 *         description: Unauthorized
 */
router.get('/', verifyToken, userController.getProfile);

/**
 * @swagger
 * /api/profile:
 *   put:
 *     summary: Memperbarui profil pengguna
 *     tags: [Profile]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [nama]
 *             properties:
 *               nama:
 *                 type: string
 *                 example: Budi Santoso
 *               tinggi_badan:
 *                 type: number
 *                 example: 172
 *               berat_badan:
 *                 type: number
 *                 example: 64
 *               target_langkah:
 *                 type: integer
 *                 example: 10000
 *     responses:
 *       200:
 *         description: Profil berhasil diperbarui
 *       400:
 *         description: Validasi gagal
 */
router.put(
  '/',
  verifyToken,
  [
    body('nama').trim().isLength({ min: 3 }).withMessage('Nama minimal 3 karakter.'),
    body('target_langkah')
      .optional()
      .isInt({ min: 1000 })
      .withMessage('Target langkah minimal 1.000.'),
    validateRequest,
  ],
  userController.updateProfile
);

/**
 * @swagger
 * /api/profile/avatar:
 *   post:
 *     summary: Mengunggah foto avatar profil (multipart/form-data)
 *     tags: [Profile]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required: [avatar]
 *             properties:
 *               avatar:
 *                 type: string
 *                 format: binary
 *     responses:
 *       200:
 *         description: Avatar berhasil diperbarui
 *       400:
 *         description: File tidak valid atau melebihi 2MB
 */
router.post('/avatar', verifyToken, uploadAvatar.single('avatar'), userController.uploadProfileAvatar);

module.exports = router;
