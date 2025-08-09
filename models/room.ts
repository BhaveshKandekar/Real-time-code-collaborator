import mongoose from 'mongoose';

const RoomSchema = new mongoose.Schema({
  roomId: { type: String, required: true, unique: true },
  code: { type: String, default: '' },
}, { timestamps: true });

export const Room = mongoose.models.Room || mongoose.model('Room', RoomSchema);
