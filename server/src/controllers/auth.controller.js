import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { z } from 'zod';
import User from '../models/User.js';

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

const setPasswordSchema = z.object({
  password: z.string().min(8),
});

function signToken(user) {
  return jwt.sign(
    { id: user._id, email: user.email, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
}

export async function login(req, res) {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ message: 'Email et mot de passe requis' });
  }
  const { email, password } = parsed.data;

  const user = await User.findOne({ email }).select('+password');
  if (!user) return res.status(401).json({ message: 'Identifiants invalides' });

  const match = await bcrypt.compare(password, user.password);
  if (!match) return res.status(401).json({ message: 'Identifiants invalides' });

  const token = signToken(user);
  return res.json({
    token,
    user: { id: user._id, email: user.email, role: user.role },
    mustChangePassword: user.isFirstLogin,
  });
}

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});

export async function register(req, res) {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ message: 'Email valide et mot de passe (8 caractères min) requis' });
  }
  const { email, password } = parsed.data;

  const exists = await User.findOne({ email });
  if (exists) return res.status(409).json({ message: 'Un compte avec cet email existe déjà' });

  const hashed = await bcrypt.hash(password, 10);
  const user = await User.create({ email, password: hashed, role: 'student', isFirstLogin: false });

  const token = signToken(user);
  return res.status(201).json({
    token,
    user: { id: user._id, email: user.email, role: user.role },
    mustChangePassword: false,
  });
}

export async function forgotPassword(req, res) {
  const parsed = z.object({ email: z.string().email() }).safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ message: 'Email invalide' });

  const user = await User.findOne({ email: parsed.data.email });
  // Réponse identique que l'utilisateur existe ou non (sécurité)
  if (!user) return res.json({ message: 'Si cet email existe, un lien a été envoyé.' });

  const token = crypto.randomBytes(32).toString('hex');
  user.resetToken = token;
  user.resetExpires = new Date(Date.now() + 3600_000); // 1h
  await user.save();

  return res.json({ message: 'Si cet email existe, un lien a été envoyé.', resetToken: token });
}

const resetPasswordSchema = z.object({
  token: z.string().min(1),
  password: z.string().min(8),
});

export async function resetPassword(req, res) {
  const parsed = resetPasswordSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ message: 'Token et mot de passe (8 caractères min) requis' });

  const { token, password } = parsed.data;
  const user = await User.findOne({ resetToken: token, resetExpires: { $gt: new Date() } });
  if (!user) return res.status(400).json({ message: 'Lien invalide ou expiré' });

  user.password = await bcrypt.hash(password, 10);
  user.resetToken = undefined;
  user.resetExpires = undefined;
  user.isFirstLogin = false;
  await user.save();

  return res.json({ message: 'Mot de passe réinitialisé avec succès' });
}

export async function setPassword(req, res) {
  const parsed = setPasswordSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ message: 'Le mot de passe doit contenir au moins 8 caractères' });
  }
  const hashed = await bcrypt.hash(parsed.data.password, 10);
  await User.findByIdAndUpdate(req.user.id, {
    password: hashed,
    isFirstLogin: false,
  });
  return res.json({ message: 'Mot de passe mis à jour' });
}
