const express = require('express');
const {
  getProfile,
  updateProfile,
  getMyRequests,
  getRequestById,
  createRequest,
  cancelRequest,
} = require('../controllers/citizenController');
const { authenticate } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');
const { handleValidationErrors } = require('../middleware/validateMiddleware');
const { createRequestValidator } = require('../validators/requestValidator');
const { updateProfileValidator } = require('../validators/userValidator');

const router = express.Router();

router.use(authenticate, authorizeRoles('citizen'));

router.get('/profile', getProfile);
router.put('/profile', updateProfileValidator, handleValidationErrors, updateProfile);
router.get('/requests', getMyRequests);
router.get('/requests/:id', getRequestById);
router.post('/requests', createRequestValidator, handleValidationErrors, createRequest);
router.put('/requests/:id/cancel', cancelRequest);

module.exports = router;
