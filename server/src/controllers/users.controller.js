import bcrypt from 'bcrypt';
import { parse } from 'csv-parse/sync';
import User from '../models/User.js';

function generateTempPassword(length = 8) {
  const chars = 'ABCDEFGHJKMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789';
  let pwd = '';
  for (let i = 0; i < length; i++) {
    pwd += chars[Math.floor(Math.random() * chars.length)];
  }
  return pwd;
}

export async function listUsers(req, res) {
  const users = await User.find({ role: 'student' }).select('-password').sort({ createdAt: -1 });
  return res.json(users);
}

export async function importUsers(req, res) {
  if (!req.file) return res.status(400).json({ message: 'Fichier CSV requis' });

  let records;
  try {
    records = parse(req.file.buffer, {
      columns: true,
      skip_empty_lines: true,
      trim: true,
    });
  } catch {
    return res.status(400).json({ message: 'Format CSV invalide' });
  }

  let created = 0;
  let skipped = 0;
  const usersCreated = [];

  for (const record of records) {
    const email = record.email?.toLowerCase()?.trim();
    const role = record.role === 'admin' ? 'admin' : 'student';
    if (!email) { skipped++; continue; }

    const exists = await User.findOne({ email });
    if (exists) { skipped++; continue; }

    const tempPassword = generateTempPassword();
    const hashed = await bcrypt.hash(tempPassword, 10);
    await User.create({ email, password: hashed, role, isFirstLogin: true });
    usersCreated.push({ email, tempPassword });
    created++;
  }

  return res.status(201).json({ created, skipped, users: usersCreated });
}

export async function deleteUser(req, res) {
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ message: 'Utilisateur non trouvé' });
  await user.deleteOne();
  return res.json({ message: 'Utilisateur supprimé' });
}
