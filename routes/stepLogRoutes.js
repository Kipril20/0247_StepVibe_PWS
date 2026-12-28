const express = require('express');
const { body, param } = require('express-validator');
const stepLogController = require('../controllers/stepLogController');
const { verifyToken } = require('../middleware/authMiddleware');
const { validateRequest } = require('../middleware/validateMiddleware');

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Step Logs
 *   description: Pencatatan dan pencarian aktivitas langkah harian (CRUDS)
 */

/**
 * @swagger
 * /api/step-logs:
 *   get:
 *     summary: Menampilkan & mencari daftar catatan langkah pengguna
 *     tags: [Step Logs]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: q
 *         schema:
 *           type: string
 *         description: Cari berdasarkan catatan
 *       - in: query
 *         name: tanggal
 *         schema:
 *           type: string
 *           format: date
 *         description: Filter tanggal spesifik (YYYY-MM-DD)
 *       - in: query
 *         name: start_date
 *         schema:
 *           type: string
 *           format: date
 *       - in: query
 *         name: end_date
 *         schema:
 *           type: string
 *           format: date
 *     responses:
 *       200:
 *         description: Daftar catatan langkah
 */
router.get('/', verifyToken, stepLogController.getStepLogs);

/**
 * @swagger
 * /api/step-logs/summary:
 *   get:
 *     summary: Mengambil ringkasan total langkah, jarak, dan kalori pengguna
 *     tags: [Step Logs]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Ringkasan statistik langkah
 */
router.get('/summary', verifyToken, stepLogController.getStepSummary);

/**
 * @swagger
 * /api/step-logs/{id}:
 *   get:
 *     summary: Mengambil detail catatan langkah berdasarkan ID
 *     tags: [Step Logs]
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
 *         description: Detail catatan langkah
 *       404:
 *         description: Catatan langkah tidak ditemukan
 */
router.get(
  '/:id',
  verifyToken,
  [param('id').isInt().withMessage('ID log harus berupa angka.'), validateRequest],
  stepLogController.getStepLogById
);

/**
 * @swagger
 * /api/step-logs:
 *   post:
 *     summary: Menambahkan catatan langkah baru (jarak & kalori dihitung otomatis)
 *     tags: [Step Logs]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [tanggal, jumlah_langkah]
 *             properties:
 *               tanggal:
 *                 type: string
 *                 format: date
 *                 example: "2026-12-28"
 *               jumlah_langkah:
 *                 type: integer
 *                 example: 8500
 *               catatan:
 *                 type: string
 *                 example: Jalan pagi di taman
 *     responses:
 *       201:
 *         description: Catatan langkah ditambahkan
 *       400:
 *         description: Validasi gagal
 */
router.post(
  '/',
  verifyToken,
  [
    body('tanggal').isISO8601().withMessage('Format tanggal harus YYYY-MM-DD.'),
    body('jumlah_langkah').isInt({ min: 1, max: 100000 }).withMessage('Jumlah langkah harus antara 1 - 100.000.'),
    validateRequest,
  ],
  stepLogController.createStepLog
);

/**
 * @swagger
 * /api/step-logs/{id}:
 *   put:
 *     summary: Memperbarui catatan langkah
 *     tags: [Step Logs]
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
 *             required: [tanggal, jumlah_langkah]
 *             properties:
 *               tanggal:
 *                 type: string
 *                 format: date
 *               jumlah_langkah:
 *                 type: integer
 *               catatan:
 *                 type: string
 *     responses:
 *       200:
 *         description: Catatan langkah diperbarui
 *       404:
 *         description: Catatan langkah tidak ditemukan
 */
router.put(
  '/:id',
  verifyToken,
  [
    param('id').isInt().withMessage('ID log harus berupa angka.'),
    body('tanggal').isISO8601().withMessage('Format tanggal harus YYYY-MM-DD.'),
    body('jumlah_langkah').isInt({ min: 1, max: 100000 }).withMessage('Jumlah langkah harus antara 1 - 100.000.'),
    validateRequest,
  ],
  stepLogController.updateStepLog
);

/**
 * @swagger
 * /api/step-logs/{id}:
 *   delete:
 *     summary: Menghapus catatan langkah
 *     tags: [Step Logs]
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
 *         description: Catatan langkah dihapus
 *       404:
 *         description: Catatan langkah tidak ditemukan
 */
router.delete(
  '/:id',
  verifyToken,
  [param('id').isInt().withMessage('ID log harus berupa angka.'), validateRequest],
  stepLogController.deleteStepLog
);

module.exports = router;
