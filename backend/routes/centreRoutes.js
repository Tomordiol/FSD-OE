const express = require('express');
const {
  getCentres,
  getCentreById,
  createCentre,
  updateCentre,
  deleteCentre,
} = require('../controllers/centreController');
const { authenticate } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');
const { handleValidationErrors } = require('../middleware/validateMiddleware');
const { centreValidator } = require('../validators/centreValidator');

const router = express.Router();

router.get('/', getCentres);
router.get('/:id', getCentreById);

router.post(
  '/',
  authenticate,
  authorizeRoles('admin'),
  centreValidator,
  handleValidationErrors,
  createCentre
);
router.put(
  '/:id',
  authenticate,
  authorizeRoles('admin'),
  centreValidator,
  handleValidationErrors,
  updateCentre
);
router.delete('/:id', authenticate, authorizeRoles('admin'), deleteCentre);

module.exports = router;
