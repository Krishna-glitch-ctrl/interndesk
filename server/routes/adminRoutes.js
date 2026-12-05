const router = require('express').Router();
const {
  getOverview,
  getUsers,
  toggleUserStatus,
  getCompanies,
  updateCompanyVerification,
  getAllJobsAdmin,
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.use(protect, authorize('admin'));

router.get('/overview', getOverview);
router.get('/users', getUsers);
router.patch('/users/:id/toggle', toggleUserStatus);
router.get('/companies', getCompanies);
router.patch('/companies/:id/verify', updateCompanyVerification);
router.get('/jobs', getAllJobsAdmin);

module.exports = router;