import asyncHandler from '../utils/asyncHandler.js';
import ApiResponse, { paginationMeta } from '../utils/ApiResponse.js';
import * as galleryService from '../services/gallery.service.js';

export const listAlbums = asyncHandler(async (req, res) => {
  const { page, limit, event } = req.query;
  const { albums, total } = await galleryService.listAlbums({ page, limit, event });
  ApiResponse.ok(res, albums, paginationMeta({ total, page, limit }));
});

export const createAlbum = asyncHandler(async (req, res) => {
  const album = await galleryService.createAlbum(req.body, req.user);
  ApiResponse.created(res, album);
});

export const getAlbum = asyncHandler(async (req, res) => {
  const data = await galleryService.getAlbum(req.params.id);
  ApiResponse.ok(res, data);
});

export const addPhotos = asyncHandler(async (req, res) => {
  const photos = await galleryService.addPhotos(req.params.id, req.body.photos, req.user);
  ApiResponse.created(res, photos);
});

export const deletePhoto = asyncHandler(async (req, res) => {
  const result = await galleryService.deletePhoto(req.params.photoId);
  ApiResponse.ok(res, result);
});

export default { listAlbums, createAlbum, getAlbum, addPhotos, deletePhoto };
