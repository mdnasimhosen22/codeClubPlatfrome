import { Router } from 'express';
import authRoutes from './auth.routes.js';
import userRoutes from './user.routes.js';
import adminRoutes from './admin.routes.js';
import wingRoutes from './wing.routes.js';
import eventRoutes from './event.routes.js';
import noticeRoutes from './notice.routes.js';
import galleryRoutes from './gallery.routes.js';
import committeeRoutes from './committee.routes.js';
import problemRoutes from './problem.routes.js';
import contestRoutes from './contest.routes.js';
import leaderboardRoutes from './leaderboard.routes.js';
import attendanceRoutes from './attendance.routes.js';
import certificateRoutes from './certificate.routes.js';
import resourceRoutes from './resource.routes.js';
import blogRoutes from './blog.routes.js';
import projectRoutes from './project.routes.js';
import recruitmentRoutes from './recruitment.routes.js';
import alumniRoutes from './alumni.routes.js';
import notificationRoutes from './notification.routes.js';
import searchRoutes from './search.routes.js';

/**
 * API root router mounted at /api/v1. New modules (wings, events, problems...)
 * are added here as they are built.
 */
const router = Router();

router.get('/health', (req, res) => {
  res.json({ success: true, data: { status: 'ok', uptime: process.uptime() } });
});

router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/admin', adminRoutes);
router.use('/wings', wingRoutes);
router.use('/events', eventRoutes);
router.use('/notices', noticeRoutes);
router.use('/gallery', galleryRoutes);
router.use('/committee', committeeRoutes);
router.use('/problems', problemRoutes);
router.use('/contests', contestRoutes);
router.use('/leaderboard', leaderboardRoutes);
router.use('/attendance', attendanceRoutes);
router.use('/certificates', certificateRoutes);
router.use('/resources', resourceRoutes);
router.use('/blogs', blogRoutes);
router.use('/projects', projectRoutes);
router.use('/recruitment', recruitmentRoutes);
router.use('/alumni', alumniRoutes);
router.use('/notifications', notificationRoutes);
router.use('/search', searchRoutes);

export default router;
