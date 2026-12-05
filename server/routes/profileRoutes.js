const router = require('express').Router();
const {
  getMyProfile,
  updateMyProfile,
  uploadResumeFile,
  getNotifications,
  markNotificationRead,
} = require('../controllers/profileController');
const { protect, authorize } = require('../middleware/authMiddleware');
const uploadResume = require('../middleware/uploadMiddleware');

router.get('/me', protect, authorize('candidate'), getMyProfile);
router.put('/me', protect, authorize('candidate'), updateMyProfile);
router.post('/resume', protect, authorize('candidate'), uploadResume.single('resume'), uploadResumeFile);

router.get('/notifications', protect, getNotifications);
router.patch('/notifications/:id/read', protect, markNotificationRead);

module.exports = router;