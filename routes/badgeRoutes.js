const express = require('express');
const { body, param } = require('express-validator');
const badgeController = require('../controllers/badgeController');
const { verifyToken, requireAdmin } = require('../middleware/authMiddleware');
const { validateRequest } = require('../middleware/validateMiddleware');

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Achievement Badges
 *   description: Manajemen lencana pencapaian dan klaim lencana (CRUDS)
 */

/**
 * @swagger
 * /api/badges:
 *   get:
 *     summary: Menampilkan & mencari daftar lencana pencapaian
 *     tags: [Achievement Badges]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: q
 *         schema:
 *           type: string
 *         description: Kata kunci pencarian nama atau deskripsi lencana
 *     responses:
 *       200:
 *         description: Daftar lencana berhasil diambil
 */
router.get('/', verifyToken, badgeController.getBadges);

/**
 * @swagger
 * /api/badges/{id}:
 *   get:
 *     summary: Mengambil detail lencana berdasarkan ID
 *     tags: [Achievement Badges]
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
 *         description: Detail lencana
 *       404:
 *         description: Lencana tidak ditemukan
 */
router.get(
  '/:id',
  verifyToken,
  [param('id').isInt().withMessage('ID badge harus berupa angka.'), validateRequest],
  badgeController.getBadgeById
);

/**
 * @swagger
 * /api/badges:
 *   post:
 *     summary: Menambahkan lencana baru (Admin)
 *     tags: [Achievement Badges]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [nama_badge, deskripsi, syarat_langkah]
 *             properties:
 *               nama_badge:
 *                 type: string
 *                 example: Pejalan Tangguh
 *               deskripsi:
 *                 type: string
 *                 example: Mencapai total 50.000 langkah
 *               syarat_langkah:
 *                 type: integer
 *                 example: 50000
 *     responses:
 *       201:
 *         description: Lencana berhasil ditambahkan
 *       403:
 *         description: Khusus Admin
 */
router.post(
  '/',
  verifyToken,
  requireAdmin,
  [
    body('nama_badge').trim().notEmpty().withMessage('Nama badge wajib diisi.'),
    body('deskripsi').trim().notEmpty().withMessage('Deskripsi wajib diisi.'),
    body('syarat_langkah').isInt({ min: 1 }).withMessage('Syarat langkah minimal 1.'),
    validateRequest,
  ],
  badgeController.createBadge
);

/**
 * @swagger
 * /api/badges/{id}:
 *   put:
 *     summary: Memperbarui lencana (Admin)
 *     tags: [Achievement Badges]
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
 *               nama_badge:
 *                 type: string
 *               deskripsi:
 *                 type: string
 *               syarat_langkah:
 *                 type: integer
 *               status_tercapai:
 *                 type: boolean
 *     responses:
 *       200:
 *         description: Lencana diperbarui
 *       404:
 *         description: Lencana tidak ditemukan
 */
router.put(
  '/:id',
  verifyToken,
  requireAdmin,
  [param('id').isInt().withMessage('ID badge harus berupa angka.'), validateRequest],
  badgeController.updateBadge
);

/**
 * @swagger
 * /api/badges/{id}:
 *   delete:
 *     summary: Menghapus lencana (Admin)
 *     tags: [Achievement Badges]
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
 *         description: Lencana dihapus
 *       404:
 *         description: Lencana tidak ditemukan
 */
router.delete(
  '/:id',
  verifyToken,
  requireAdmin,
  [param('id').isInt().withMessage('ID badge harus berupa angka.'), validateRequest],
  badgeController.deleteBadge
);

/**
 * @swagger
 * /api/badges/{id}/claim:
 *   post:
 *     summary: Mengklaim lencana jika total langkah user memenuhi syarat
 *     tags: [Achievement Badges]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       201:
 *         description: Lencana berhasil diklaim
 *       400:
 *         description: Syarat langkah belum terpenuhi
 *       409:
 *         description: Lencana sudah pernah diklaim
 */
router.post(
  '/:id/claim',
  verifyToken,
  [param('id').isInt().withMessage('ID badge harus berupa angka.'), validateRequest],
  badgeController.claimBadge
);

module.exports = router;
