import QRCode from 'qrcode';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import ApiError from '../utils/ApiError.js';
import env from '../config/env.js';
import { Certificate } from '../models/Certificate.js';
import { User } from '../models/User.js';
import { Event } from '../models/Event.js';
import { getSettings } from './setting.service.js';

async function generateCertId() {
  const year = new Date().getFullYear();
  const count = await Certificate.countDocuments({});
  return `CC-${year}-${String(count + 1).padStart(6, '0')}`;
}

export async function issueCertificate({ userId, eventId, type, title }, actor) {
  const user = await User.findById(userId);
  if (!user) throw ApiError.notFound('User not found');

  let event = null;
  if (eventId) {
    event = await Event.findById(eventId);
    if (!event) throw ApiError.notFound('Event not found');
  }

  let certId = await generateCertId();
  let cert;
  // Retry on the (very unlikely) certId collision.
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      cert = await Certificate.create({
        certId,
        user: userId,
        event: eventId || null,
        type: type || 'participation',
        title: title || 'Certificate of Participation',
        issuedBy: actor._id,
      });
      break;
    } catch (e) {
      if (e.code === 11000) {
        certId = await generateCertId();
        continue;
      }
      throw e;
    }
  }

  return cert;
}

/** Bulk-generate certificates for all attendees of an event. */
export async function bulkIssueForEvent(eventId, type, actor) {
  const event = await Event.findById(eventId);
  if (!event) throw ApiError.notFound('Event not found');

  const { Attendance } = await import('../models/Attendance.js');
  const attendances = await Attendance.find({ event: eventId }).distinct('user');

  const created = [];
  for (const userId of attendances) {
    const existing = await Certificate.findOne({ user: userId, event: eventId });
    if (existing) continue;
    created.push(await issueCertificate({ userId, eventId, type }, actor));
  }
  return { issued: created.length, total: attendances.length };
}

export async function verifyCertificate(certId) {
  const cert = await Certificate.findOne({ certId }).populate('user', 'name').populate('event', 'title start');
  if (!cert) throw ApiError.notFound('Certificate not found');

  return {
    certId: cert.certId,
    name: cert.user?.name,
    event: cert.event?.title || null,
    eventDate: cert.event?.start || null,
    type: cert.type,
    title: cert.title,
    issuedAt: cert.issuedAt,
    status: cert.revoked ? 'revoked' : 'valid',
  };
}

export async function revokeCertificate(certId, actor) {
  const cert = await Certificate.findOne({ certId });
  if (!cert) throw ApiError.notFound('Certificate not found');
  cert.revoked = true;
  cert.revokedAt = new Date();
  await cert.save();
  return cert;
}

export async function listUserCertificates(userId) {
  return Certificate.find({ user: userId }).populate('event', 'title').sort({ issuedAt: -1 });
}

/**
 * Generate a certificate PDF on demand (never stored). Includes member name,
 * event, date, unique id and a QR to the public verify page.
 */
export async function generateCertificatePdf(certId) {
  const cert = await Certificate.findOne({ certId }).populate('user', 'name').populate('event', 'title start');
  if (!cert) throw ApiError.notFound('Certificate not found');

  const settings = await getSettings();
  const clubName = settings.club?.name || 'CodeClub Platform';

  const verifyUrl = `${env.clientUrl}/verify/${certId}`;
  const qrDataUrl = await QRCode.toDataURL(verifyUrl, { width: 120, margin: 1 });

  const pdf = await PDFDocument.create();
  const page = pdf.addPage([842, 595]); // A4 landscape
  const { width, height } = page.getSize();

  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);

  // Border
  page.drawRectangle({ x: 20, y: 20, width: width - 40, height: height - 40, borderColor: rgb(0.21, 0.27, 0.6), borderWidth: 3 });

  const center = width / 2;

  page.drawText(clubName, { x: center - 150, y: height - 100, size: 24, font: bold, color: rgb(0.15, 0.17, 0.35) });

  page.drawText('CERTIFICATE', { x: center - 120, y: height - 160, size: 40, font: bold, color: rgb(0.21, 0.27, 0.6) });

  page.drawText('This certificate is proudly presented to', { x: center - 150, y: height - 210, size: 14, font });

  page.drawText(cert.user?.name || 'Member', { x: center - 180, y: height - 260, size: 28, font: bold, color: rgb(0.1, 0.1, 0.2) });

  const eventLine = cert.event?.title ? `for ${cert.event.title}` : '';
  page.drawText(eventLine, { x: center - 120, y: height - 300, size: 14, font });
  page.drawText(`Date: ${new Date(cert.issuedAt).toLocaleDateString()}`, { x: center - 60, y: height - 330, size: 12, font });

  // QR + cert id
  const qrPng = await pdf.embedPng(qrDataUrl);
  page.drawImage(qrPng, { x: width - 160, y: 40, width: 120, height: 120 });
  page.drawText(cert.certId, { x: center - 40, y: 60, size: 12, font: bold });
  page.drawText('Scan to verify', { x: width - 160, y: 30, size: 9, font });

  const bytes = await pdf.save();
  return Buffer.from(bytes);
}

export default {
  issueCertificate,
  bulkIssueForEvent,
  verifyCertificate,
  revokeCertificate,
  listUserCertificates,
  generateCertificatePdf,
};
