import mongoose from 'mongoose';

const UserSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  hashedPassword: { type: String, required: true },
  role: { type: String, enum: ['viewer', 'editor', 'admin'], default: 'editor' },
}, { timestamps: true });

export const User = mongoose.models.User || mongoose.model('User', UserSchema);
