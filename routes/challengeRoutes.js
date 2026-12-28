const express = require('express');
const { body, param } = require('express-validator');
const challengeController = require('../controllers/challengeController');
const { verifyToken, requireAdmin } = require('../middleware/authMiddleware');
const { validateRequest } = require('../middleware/validateMiddleware');

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Challenges
 *   description: Manajemen tantangan jalan kaki (CRUDS + Join & Progress)
 */

/**
 * @swagger
 * /api/challenges:
 *   get:
 *     summary: Menampilkan & mencari daftar tantangan jalan kaki
 *     tags: [Challenges]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: q
 *         schema:
 *           type: string
 *         description: Kata kunci pencarian judul atau deskripsi
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [active, upcoming, completed]
 *     responses:
 *       200:
 *         description: Daftar challenge berhasil diambil
 */
router.get('/', verifyToken, challengeController.getChallenges);

/**
 * @swagger
 * /api/challenges/{id}:
 *   get:
 *     summary: Mengambil detail challenge beserta daftar peserta
 *     tags: [Challenges]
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
 *         description: Detail challenge
 *       404:
 *         description: Challenge tidak ditemukan
 */
router.get(
  '/:id',
  verifyToken,
  [param('id').isInt().withMessage('ID challenge harus berupa angka.'), validateRequest],
  challengeController.getChallengeById
);

/**
 * @swagger
 * /api/challenges:
 *   post:
 *     summary: Membuat challenge baru (Admin)
 *     tags: [Challenges]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [judul, deskripsi, target_langkah, tanggal_mulai, tanggal_selesai]
 *             properties:
 *               judul:
 *                 type: string
 *                 example: Tantangan 70K Mingguan
 *               deskripsi:
 *                 type: string
 *                 example: Capai 70.000 langkah dalam 7 hari
 *               target_langkah:
 *                 type: integer
 *                 example: 70000
 *               tanggal_mulai:
 *                 type: string
 *                 format: date
 *                 example: "2026-12-28"
 *               tanggal_selesai:
 *                 type: string
 *                 format: date
 *                 example: "2027-01-04"
 *               status:
 *                 type: string
 *                 enum: [active, upcoming, completed]
 *     responses:
 *       201:
 *         description: Challenge berhasil dibuat
 *       403:
 *         description: Khusus Admin
 */
router.post(
  '/',
  verifyToken,
  requireAdmin,
  [
    body('judul').trim().notEmpty().withMessage('Judul challenge wajib diisi.'),
    body('deskripsi').trim().notEmpty().withMessage('Deskripsi wajib diisi.'),
    body('target_langkah').isInt({ min: 1000 }).withMessage('Target langkah minimal 1.000.'),
    body('tanggal_mulai').isISO8601().withMessage('Format tanggal mulai harus YYYY-MM-DD.'),
    body('tanggal_selesai').isISO8601().withMessage('Format tanggal selesai harus YYYY-MM-DD.'),
    validateRequest,
  ],
  challengeController.createChallenge
);

/**
 * @swagger
 * /api/challenges/{id}:
 *   put:
 *     summary: Memperbarui challenge (Admin)
 *     tags: [Challenges]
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
 *               judul:
 *                 type: string
 *               deskripsi:
 *                 type: string
 *               target_langkah:
 *                 type: integer
 *               tanggal_mulai:
 *                 type: string
 *                 format: date
 *               tanggal_selesai:
 *                 type: string
 *                 format: date
 *               status:
 *                 type: string
 *                 enum: [active, upcoming, completed]
 *     responses:
 *       200:
 *         description: Challenge berhasil diperbarui
 *       404:
 *         description: Challenge tidak ditemukan
 */
router.put(
  '/:id',
  verifyToken,
  requireAdmin,
  [param('id').isInt().withMessage('ID challenge harus berupa angka.'), validateRequest],
  challengeController.updateChallenge
);

/**
 * @swagger
 * /api/challenges/{id}:
 *   delete:
 *     summary: Menghapus challenge (Admin)
 *     tags: [Challenges]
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
 *         description: Challenge berhasil dihapus
 *       404:
 *         description: Challenge tidak ditemukan
 */
router.delete(
  '/:id',
  verifyToken,
  requireAdmin,
  [param('id').isInt().withMessage('ID challenge harus berupa angka.'), validateRequest],
  challengeController.deleteChallenge
);

/**
 * @swagger
 * /api/challenges/{id}/join:
 *   post:
 *     summary: Bergabung ke sebuah challenge
 *     tags: [Challenges]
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
 *         description: Berhasil bergabung ke challenge
 *       409:
 *         description: Sudah bergabung dalam challenge ini
 */
router.post(
  '/:id/join',
  verifyToken,
  [param('id').isInt().withMessage('ID challenge harus berupa angka.'), validateRequest],
  challengeController.joinChallenge
);

/**
 * @swagger
 * /api/challenges/{id}/progress:
 *   patch:
 *     summary: Memperbarui progress langkah pada challenge yang diikuti
 *     tags: [Challenges]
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
 *             required: [progress_langkah]
 *             properties:
 *               progress_langkah:
 *                 type: integer
 *                 example: 15000
 *     responses:
 *       200:
 *         description: Progress challenge diperbarui
 *       404:
 *         description: Peserta challenge tidak ditemukan
 */
router.patch(
  '/:id/progress',
  verifyToken,
  [
    param('id').isInt().withMessage('ID challenge harus berupa angka.'),
    body('progress_langkah').isInt({ min: 0 }).withMessage('Progress langkah tidak boleh negatif.'),
    validateRequest,
  ],
  challengeController.updateChallengeProgress
);

module.exports = router;
