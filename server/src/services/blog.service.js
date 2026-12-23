import ApiError from '../utils/ApiError.js';
import { Blog } from '../models/Blog.js';
import { Comment } from '../models/Comment.js';
import { sanitizeHtml, stripHtml } from '../utils/sanitize.js';

function slugify(str) {
  return String(str).toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}

export async function listBlogs({ page = 1, limit = 20, status = 'published', q } = {}) {
  const filter = { deletedAt: null, status };
  if (q) filter.$text = { $search: q };

  const [total, blogs] = await Promise.all([
    Blog.countDocuments(filter),
    Blog.find(filter).populate('author', 'name avatar').sort({ publishedAt: -1, createdAt: -1 }).skip((page - 1) * limit).limit(limit),
  ]);
  return { blogs, total };
}

export async function getBlog(slug) {
  const blog = await Blog.findOne({ slug, deletedAt: null }).populate('author', 'name avatar');
  if (!blog) throw ApiError.notFound('Blog not found');
  return blog;
}

export async function submitBlog(input, author) {
  const slug = input.slug || slugify(input.title);
  return Blog.create({
    title: input.title,
    slug,
    content: input.content,
    excerpt: stripHtml(input.content).slice(0, 200),
    cover: input.cover,
    tags: input.tags || [],
    author: author._id,
    status: 'pending',
  });
}

export async function setBlogStatus(slug, status, rejectReason, actor) {
  const blog = await Blog.findOne({ slug, deletedAt: null });
  if (!blog) throw ApiError.notFound('Blog not found');
  blog.status = status;
  if (status === 'rejected') blog.rejectReason = rejectReason || '';
  if (status === 'published') blog.publishedAt = new Date();
  await blog.save();
  return blog;
}

export async function toggleLike(slug, userId) {
  const blog = await Blog.findOne({ slug, deletedAt: null });
  if (!blog) throw ApiError.notFound('Blog not found');
  const idx = blog.likes.findIndex((id) => String(id) === String(userId));
  if (idx >= 0) blog.likes.splice(idx, 1);
  else blog.likes.push(userId);
  await blog.save();
  return { likes: blog.likes.length, liked: idx < 0 };
}

export async function addComment(slug, userId, body) {
  const blog = await Blog.findOne({ slug, deletedAt: null });
  if (!blog) throw ApiError.notFound('Blog not found');
  return Comment.create({ problem: blog._id, user: userId, body });
}

export default { listBlogs, getBlog, submitBlog, setBlogStatus, toggleLike, addComment };
