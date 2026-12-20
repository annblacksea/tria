import mongoose from 'mongoose';
import { ROLE } from '../constants/roles.js';

const UserSchema = mongoose.Schema(
  {
    login: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    role: { type: Number, default: ROLE.USER },
    favorite: { type: [String], default: [] },
  },
  { timestamps: true }, //добавляются даты создания и изменения
);

export const User = mongoose.model('User', UserSchema);
