const express = require('express');
const { body, param } = require('express-validator');
const reminderController = require('../controllers/reminderController');
const { verifyToken } = require('../middleware/authMiddleware');
const { validateRequest } = require('../middleware/validateMiddleware');

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Daily Reminders
 *   description: Pengelolaan pengingat jalan kaki harian (CRUDS)
 */

/**
 * @swagger
 * /api/reminders:
 *   get:
 *     summary: Menampilkan & mencari daftar pengingat harian
 *     tags: [Daily Reminders]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: q
 *         schema:
 *           type: string
 *         description: Kata kunci pencarian judul atau hari aktif
 *       - in: query
 *         name: is_active
 *         schema:
 *           type: boolean
 *     responses:
 *       200:
 *         description: Daftar pengingat berhasil diambil
 */
router.get('/', verifyToken, reminderController.getReminders);

/**
 * @swagger
 * /api/reminders/{id}:
 *   get:
 *     summary: Mengambil detail pengingat berdasarkan ID
 *     tags: [Daily Reminders]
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
 *         description: Detail pengingat
 *       404:
 *         description: Pengingat tidak ditemukan
 */
router.get(
  '/:id',
  verifyToken,
  [param('id').isInt().withMessage('ID reminder harus berupa angka.'), validateRequest],
  reminderController.getReminderById
);

/**
 * @swagger
 * /api/reminders:
 *   post:
 *     summary: Menambahkan pengingat harian baru
 *     tags: [Daily Reminders]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [judul, waktu_pengingat]
 *             properties:
 *               judul:
 *                 type: string
 *                 example: Jalan Sore
 *               waktu_pengingat:
 *                 type: string
 *                 example: "17:00"
 *               hari_aktif:
 *                 type: string
 *                 example: Setiap Hari
 *               is_active:
 *                 type: boolean
 *                 default: true
 *     responses:
 *       201:
 *         description: Pengingat ditambahkan
 */
router.post(
  '/',
  verifyToken,
  [
    body('judul').trim().notEmpty().withMessage('Judul pengingat wajib diisi.'),
    body('waktu_pengingat').trim().notEmpty().withMessage('Waktu pengingat wajib diisi.'),
    validateRequest,
  ],
  reminderController.createReminder
);

/**
 * @swagger
 * /api/reminders/{id}:
 *   put:
 *     summary: Memperbarui pengingat harian
 *     tags: [Daily Reminders]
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
 *               waktu_pengingat:
 *                 type: string
 *               hari_aktif:
 *                 type: string
 *               is_active:
 *                 type: boolean
 *     responses:
 *       200:
 *         description: Pengingat diperbarui
 *       404:
 *         description: Pengingat tidak ditemukan
 */
router.put(
  '/:id',
  verifyToken,
  [param('id').isInt().withMessage('ID reminder harus berupa angka.'), validateRequest],
  reminderController.updateReminder
);

/**
 * @swagger
 * /api/reminders/{id}:
 *   delete:
 *     summary: Menghapus pengingat harian
 *     tags: [Daily Reminders]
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
 *         description: Pengingat dihapus
 *       404:
 *         description: Pengingat tidak ditemukan
 */
router.delete(
  '/:id',
  verifyToken,
  [param('id').isInt().withMessage('ID reminder harus berupa angka.'), validateRequest],
  reminderController.deleteReminder
);

module.exports = router;
