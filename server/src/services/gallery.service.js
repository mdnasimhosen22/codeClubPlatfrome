import ApiError from '../utils/ApiError.js';
import { Album } from '../models/Album.js';
import { Photo } from '../models/Photo.js';

export async function listAlbums({ page = 1, limit = 20, event } = {}) {
  const filter = { deletedAt: null };
  if (event) filter.event = event;

  const [total, albums] = await Promise.all([
    Album.countDocuments(filter),
    Album.find(filter)
      .populate('event', 'title slug')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
  ]);

  // Attach photo counts.
  const counts = await Photo.aggregate([
    { $match: { album: { $in: albums.map((a) => a._id) } } },
    { $group: { _id: '$album', count: { $sum: 1 } } },
  ]);
  const countMap = new Map(counts.map((c) => [String(c._id), c.count]));
  const data = albums.map((a) => ({ ...a.toObject(), photoCount: countMap.get(String(a._id)) || 0 }));

  return { albums: data, total };
}

export async function createAlbum(input, actor) {
  return Album.create({ ...input, createdBy: actor._id });
}

export async function getAlbum(id) {
  const album = await Album.findOne({ _id: id, deletedAt: null }).populate('event', 'title slug');
  if (!album) throw ApiError.notFound('Album not found');
  const photos = await Photo.find({ album: album._id }).sort({ order: 1, createdAt: 1 });
  return { album, photos };
}

export async function addPhotos(albumId, photos, actor) {
  const album = await Album.findOne({ _id: albumId, deletedAt: null });
  if (!album) throw ApiError.notFound('Album not found');
  const docs = photos.map((p) => ({ album: album._id, url: p.url, public_id: p.public_id, caption: p.caption || '' }));
  const created = await Photo.insertMany(docs);
  return created;
}

export async function deletePhoto(photoId) {
  const photo = await Photo.findById(photoId);
  if (!photo) throw ApiError.notFound('Photo not found');
  await photo.deleteOne();
  return { message: 'Photo deleted' };
}

export default { listAlbums, createAlbum, getAlbum, addPhotos, deletePhoto };
