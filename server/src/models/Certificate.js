import { Schema, model } from 'mongoose';

/**
 * Certificate. `certId` is a human-friendly unique id (CC-2026-000123).
 * PDF is generated on demand (never stored). `revoked` marks invalidation.
 */
const certificateSchema = new Schema(
  {
    certId: { type: String, required: true, unique: true, index: true },
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    event: { type: Schema.Types.ObjectId, ref: 'Event', default: null },
    type: { type: String, enum: ['participation', 'winner', 'volunteer', 'speaker'], default: 'participation' },
    title: { type: String, default: 'Certificate of Participation' },
    issuedAt: { type: Date, default: Date.now },
    issuedBy: { type: Schema.Types.ObjectId, ref: 'User' },
    revoked: { type: Boolean, default: false },
    revokedAt: { type: Date, default: null },
  },
  { timestamps: true },
);

certificateSchema.index({ user: 1 });
certificateSchema.index({ event: 1 });

export const Certificate = model('Certificate', certificateSchema);
export default Certificate;
