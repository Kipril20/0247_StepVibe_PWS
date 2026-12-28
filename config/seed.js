const bcrypt = require('bcryptjs');
require('dotenv').config();
const {
  sequelize,
  User,
  StepLog,
  DailyReminder,
  AchievementBadge,
  Challenge,
} = require('../models');

const seed = async () => {
  try {
    await sequelize.sync({ alter: true });
    console.log('Database tables synced.');

    const adminPassword = await bcrypt.hash('admin12345', 10);
    const userPassword = await bcrypt.hash('user12345', 10);

    const [admin] = await User.findOrCreate({
      where: { email: 'admin@stepvibe.id' },
      defaults: {
        nama: 'Admin StepVibe',
        password_hash: adminPassword,
        role: 'admin',
        tinggi_badan: 172,
        berat_badan: 68,
        target_langkah: 10000,
      },
    });

    const [user] = await User.findOrCreate({
      where: { email: 'user@stepvibe.id' },
      defaults: {
        nama: 'Pengguna StepVibe',
        password_hash: userPassword,
        role: 'user',
        tinggi_badan: 165,
        berat_badan: 60,
        target_langkah: 10000,
      },
    });

    await StepLog.findOrCreate({
      where: { id_user: user.id_user, tanggal: '2026-12-28' },
      defaults: {
        jumlah_langkah: 8500,
        jarak_km: 5.82,
        kalori_terbakar: 331.5,
        catatan: 'Jalan pagi di sekitar kampus',
      },
    });

    await DailyReminder.findOrCreate({
      where: { id_user: user.id_user, judul: 'Jalan Sore Sehat' },
      defaults: {
        waktu_pengingat: '17:00',
        hari_aktif: 'Setiap Hari',
        is_active: true,
      },
    });

    await AchievementBadge.findOrCreate({
      where: { nama_badge: 'Langkah Pertama' },
      defaults: {
        id_user: admin.id_user,
        deskripsi: 'Berhasil mencatat minimal 5.000 langkah pertama',
        syarat_langkah: 5000,
        status_tercapai: false,
      },
    });

    await AchievementBadge.findOrCreate({
      where: { nama_badge: 'Pejalan Konsisten' },
      defaults: {
        id_user: admin.id_user,
        deskripsi: 'Mencapai total akumulasi 50.000 langkah',
        syarat_langkah: 50000,
        status_tercapai: false,
      },
    });

    await Challenge.findOrCreate({
      where: { judul: 'Tantangan 70K Mingguan' },
      defaults: {
        created_by: admin.id_user,
        deskripsi: 'Capai total 70.000 langkah dalam satu minggu penuh',
        target_langkah: 70000,
        tanggal_mulai: '2026-12-28',
        tanggal_selesai: '2027-01-04',
        status: 'active',
      },
    });

    console.log('Seed data completed successfully.');
    process.exit(0);
  } catch (err) {
    console.error('Seed failed:', err);
    process.exit(1);
  }
};

seed();
