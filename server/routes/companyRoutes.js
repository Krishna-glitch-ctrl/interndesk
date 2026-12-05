const router = require('express').Router();
const { getMyCompany, upsertCompany, getCompanyById } = require('../controllers/companyController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.get('/me', protect, authorize('recruiter'), getMyCompany);
router.put('/me', protect, authorize('recruiter'), upsertCompany);
router.get('/:id', getCompanyById);

module.exports = router;