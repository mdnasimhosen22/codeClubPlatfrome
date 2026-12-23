import { Schema, model } from 'mongoose';

/**
 * Attendance: one per user per event (unique index). Method is 'qr' (scanned)
 * or 'manual' (organiser). QR tokens are rotating (TOTP-style, stateless).
 */
const attendanceSchema = new Schema(
  {
    event: { type: Schema.Types.ObjectId, ref: 'Event', required: true, index: true },
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    method: { type: String, enum: ['qr', 'manual'], default: 'qr' },
    attendedAt: { type: Date, default: Date.now },
    markedBy: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true },
);

attendanceSchema.index({ event: 1, user: 1 }, { unique: true });
attendanceSchema.index({ event: 1, attendedAt: -1 });

export const Attendance = model('Attendance', attendanceSchema);
export default Attendance;
