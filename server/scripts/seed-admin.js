import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import bcrypt from 'bcrypt';
import mongoose from 'mongoose';

dotenv.config({ path: join(dirname(fileURLToPath(import.meta.url)), '../../.env') });

const UserSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['admin', 'student'], default: 'student' },
  isFirstLogin: { type: Boolean, default: false },
});
const User = mongoose.model('User', UserSchema);

const EMAIL = process.argv[2] || 'admin@corelab.com';
const PASSWORD = process.argv[3] || 'Admin1234!';

await mongoose.connect(process.env.MONGO_URI);

const exists = await User.findOne({ email: EMAIL });
if (exists) {
  console.log(`Utilisateur ${EMAIL} existe déjà (rôle: ${exists.role})`);
} else {
  const hashed = await bcrypt.hash(PASSWORD, 10);
  await User.create({ email: EMAIL, password: hashed, role: 'admin', isFirstLogin: false });
  console.log(`Admin créé : ${EMAIL} / ${PASSWORD}`);
}

await mongoose.disconnect();
