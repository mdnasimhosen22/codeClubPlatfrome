import asyncHandler from '../utils/asyncHandler.js';
import ApiResponse, { paginationMeta } from '../utils/ApiResponse.js';
import * as eventService from '../services/event.service.js';
import { Parser } from 'json2csv';

export const listEvents = asyncHandler(async (req, res) => {
  const { page, limit, wing, type, status, upcoming } = req.query;
  const { events, total } = await eventService.listEvents({ page, limit, wing, type, status, upcoming });
  ApiResponse.ok(res, events, paginationMeta({ total, page, limit }));
});

export const getEvent = asyncHandler(async (req, res) => {
  const data = await eventService.getEventBySlug(req.params.slug);
  ApiResponse.ok(res, data);
});

export const createEvent = asyncHandler(async (req, res) => {
  const event = await eventService.createEvent(req.body, req.user);
  ApiResponse.created(res, event);
});

export const updateEvent = asyncHandler(async (req, res) => {
  const event = await eventService.updateEvent(req.params.slug, req.body, req.user);
  ApiResponse.ok(res, event);
});

export const deleteEvent = asyncHandler(async (req, res) => {
  const result = await eventService.softDeleteEvent(req.params.slug, req.user);
  ApiResponse.ok(res, result);
});

export const register = asyncHandler(async (req, res) => {
  const result = await eventService.registerForEvent(req.params.slug, req.user);
  ApiResponse.ok(res, result);
});

export const cancelRegistration = asyncHandler(async (req, res) => {
  const result = await eventService.cancelRegistration(req.params.slug, req.user);
  ApiResponse.ok(res, result);
});

export const listRegistrations = asyncHandler(async (req, res) => {
  const { page, limit, status } = req.query;
  const { registrations, total } = await eventService.listRegistrations(req.params.slug, { page, limit, status });
  ApiResponse.ok(res, registrations, paginationMeta({ total, page, limit }));
});

export const exportRegistrations = asyncHandler(async (req, res) => {
  const rows = await eventService.exportRegistrations(req.params.slug);
  const fields = ['name', 'email', 'studentId', 'batch', 'status', 'registeredAt'];
  const csv = new Parser({ fields }).parse(rows);
  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', `attachment; filename="registrations-${req.params.slug}.csv"`);
  res.send(csv);
});

export default {
  listEvents,
  getEvent,
  createEvent,
  updateEvent,
  deleteEvent,
  register,
  cancelRegistration,
  listRegistrations,
  exportRegistrations,
};
