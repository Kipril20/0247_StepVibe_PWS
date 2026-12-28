const express = require('express');
const { body, param } = require('express-validator');
const userController = require('../controllers/userController');
const { verifyToken, requireAdmin } = require('../middleware/authMiddleware');
const { validateRequest } = require('../middleware/validateMiddleware');

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Users (Admin)
 *   description: Manajemen pengguna oleh Admin (CRUDS)
 */

/**
 * @swagger
 * /api/users:
 *   get:
 *     summary: Menampilkan & mencari daftar pengguna (Admin)
 *     tags: [Users (Admin)]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: q
 *         schema:
 *           type: string
 *         description: Kata kunci pencarian nama atau email
 *       - in: query
 *         name: role
 *         schema:
 *           type: string
 *           enum: [user, admin]
 *     responses:
 *       200:
 *         description: Daftar pengguna berhasil diambil
 *       403:
 *         description: Khusus Admin
 */
router.get('/', verifyToken, requireAdmin, userController.getAllUsers);

/**
 * @swagger
 * /api/users/{id}:
 *   get:
 *     summary: Mengambil detail pengguna berdasarkan ID (Admin)
 *     tags: [Users (Admin)]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Detail pengguna berhasil diambil
 *       404:
 *         description: User tidak ditemukan
 */
router.get(
  '/:id',
  verifyToken,
  requireAdmin,
  [param('id').isInt().withMessage('ID user harus berupa angka.'), validateRequest],
  userController.getUserById
);

/**
 * @swagger
 * /api/users:
 *   post:
 *     summary: Membuat pengguna baru (Admin)
 *     tags: [Users (Admin)]
 *     security:
 *       - bearerAuth: []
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
 *               email:
 *                 type: string
 *                 format: email
 *               password:
 *                 type: string
 *                 minLength: 8
 *               role:
 *                 type: string
 *                 enum: [user, admin]
 *     responses:
 *       201:
 *         description: User berhasil dibuat
 */
router.post(
  '/',
  verifyToken,
  requireAdmin,
  [
    body('nama').trim().isLength({ min: 3 }).withMessage('Nama minimal 3 karakter.'),
    body('email').trim().isEmail().withMessage('Format email tidak valid.'),
    body('password').isLength({ min: 8 }).withMessage('Password minimal 8 karakter.'),
    validateRequest,
  ],
  userController.createUser
);

/**
 * @swagger
 * /api/users/{id}:
 *   put:
 *     summary: Memperbarui data pengguna (Admin)
 *     tags: [Users (Admin)]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               nama:
 *                 type: string
 *               role:
 *                 type: string
 *                 enum: [user, admin]
 *               tinggi_badan:
 *                 type: number
 *               berat_badan:
 *                 type: number
 *               target_langkah:
 *                 type: integer
 *     responses:
 *       200:
 *         description: User berhasil diperbarui
 *       404:
 *         description: User tidak ditemukan
 */
router.put(
  '/:id',
  verifyToken,
  requireAdmin,
  [param('id').isInt().withMessage('ID user harus berupa angka.'), validateRequest],
  userController.updateUser
);

/**
 * @swagger
 * /api/users/{id}:
 *   delete:
 *     summary: Menghapus pengguna (Admin)
 *     tags: [Users (Admin)]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: User berhasil dihapus
 *       404:
 *         description: User tidak ditemukan
 */
router.delete(
  '/:id',
  verifyToken,
  requireAdmin,
  [param('id').isInt().withMessage('ID user harus berupa angka.'), validateRequest],
  userController.deleteUser
);

module.exports = router;
