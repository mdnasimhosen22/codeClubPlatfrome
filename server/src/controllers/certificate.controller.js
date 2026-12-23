import asyncHandler from '../utils/asyncHandler.js';
import ApiResponse from '../utils/ApiResponse.js';
import * as certificateService from '../services/certificate.service.js';

export const issue = asyncHandler(async (req, res) => {
  const cert = await certificateService.issueCertificate(req.body, req.user);
  ApiResponse.created(res, cert);
});

export const bulkIssue = asyncHandler(async (req, res) => {
  const result = await certificateService.bulkIssueForEvent(req.params.eventId, req.body.type, req.user);
  ApiResponse.ok(res, result);
});

export const verify = asyncHandler(async (req, res) => {
  const data = await certificateService.verifyCertificate(req.params.certId);
  ApiResponse.ok(res, data);
});

export const revoke = asyncHandler(async (req, res) => {
  const cert = await certificateService.revokeCertificate(req.params.certId, req.user);
  ApiResponse.ok(res, cert);
});

export const myCertificates = asyncHandler(async (req, res) => {
  const certs = await certificateService.listUserCertificates(req.user._id);
  ApiResponse.ok(res, certs);
});

export const downloadPdf = asyncHandler(async (req, res) => {
  const pdf = await certificateService.generateCertificatePdf(req.params.certId);
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="${req.params.certId}.pdf"`);
  res.send(pdf);
});

export default { issue, bulkIssue, verify, revoke, myCertificates, downloadPdf };
