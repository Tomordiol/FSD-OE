const express = require('express');
const {
  getDashboard,
  getUsers,
  createUser,
  updateUser,
  deleteUser,
  getAllRequests,
  getAdminRequestById,
  getAllRecords,
  getStatistics,
} = require('../controllers/adminController');
const { authenticate } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');
const { handleValidationErrors } = require('../middleware/validateMiddleware');
const {
  adminCreateUserValidator,
  adminUpdateUserValidator,
} = require('../validators/userValidator');

const router = express.Router();

router.use(authenticate, authorizeRoles('admin'));

router.get('/dashboard', getDashboard);
router.get('/users', getUsers);
router.post('/users', adminCreateUserValidator, handleValidationErrors, createUser);
router.put('/users/:id', adminUpdateUserValidator, handleValidationErrors, updateUser);
router.delete('/users/:id', deleteUser);
router.get('/requests', getAllRequests);
router.get('/requests/:id', getAdminRequestById);
router.get('/records', getAllRecords);
router.get('/statistics', getStatistics);

module.exports = router;
