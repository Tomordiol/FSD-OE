const express = require('express');
const {
  getAssignedRequests,
  getStaffRequestById,
  acceptRequest,
  rejectRequest,
  updateRequestStatus,
  getStaffRecords,
} = require('../controllers/staffController');
const { authenticate } = require('../middleware/authMiddleware');
const {
  authorizeRoles,
  ensureStaffAssignedCentre,
} = require('../middleware/roleMiddleware');
const { handleValidationErrors } = require('../middleware/validateMiddleware');
const {
  updateStatusValidator,
  rejectRequestValidator,
} = require('../validators/requestValidator');

const router = express.Router();

router.use(authenticate, authorizeRoles('staff'), ensureStaffAssignedCentre);

router.get('/requests', getAssignedRequests);
router.get('/requests/:id', getStaffRequestById);
router.put('/requests/:id/accept', acceptRequest);
router.put(
  '/requests/:id/reject',
  rejectRequestValidator,
  handleValidationErrors,
  rejectRequest
);
router.put(
  '/requests/:id/status',
  updateStatusValidator,
  handleValidationErrors,
  updateRequestStatus
);
router.get('/records', getStaffRecords);

module.exports = router;
