const CollectionCentre = require('../models/CollectionCentre');
const CollectionRequest = require('../models/CollectionRequest');

/**
 * @desc    Get all collection centres with search and filters
 * @route   GET /api/centres
 * @access  Public
 */
const getCentres = async (req, res, next) => {
  try {
    const { city, pinCode, category, status, search } = req.query;
    const filter = {};

    if (status && status !== 'all') {
      filter.status = status;
    }

    if (city) {
      filter.city = { $regex: city.trim(), $options: 'i' };
    }

    if (pinCode) {
      filter.pinCode = { $regex: pinCode.trim(), $options: 'i' };
    }

    if (category && category !== 'all') {
      filter.acceptedCategories = category;
    }

    if (search) {
      const term = search.trim();
      filter.$or = [
        { centreName: { $regex: term, $options: 'i' } },
        { city: { $regex: term, $options: 'i' } },
        { pinCode: { $regex: term, $options: 'i' } },
        { address: { $regex: term, $options: 'i' } },
        { centreId: { $regex: term, $options: 'i' } },
      ];
    }

    const centres = await CollectionCentre.find(filter).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: centres.length,
      centres,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Get single collection centre by ID
 * @route   GET /api/centres/:id
 * @access  Public
 */
const getCentreById = async (req, res, next) => {
  try {
    const centre = await CollectionCentre.findById(req.params.id);
    if (!centre) {
      return res.status(404).json({
        success: false,
        message: 'Collection centre not found.',
      });
    }

    return res.status(200).json({
      success: true,
      centre,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Create a new collection centre
 * @route   POST /api/centres
 * @access  Private (Admin)
 */
const createCentre = async (req, res, next) => {
  try {
    const {
      centreName,
      centreId,
      address,
      city,
      pinCode,
      contactNumber,
      email,
      operatingHours,
      acceptedCategories,
      status,
    } = req.body;

    const payload = {
      centreName,
      address,
      city,
      pinCode,
      contactNumber,
      email,
      operatingHours,
      acceptedCategories,
      status: status || 'Active',
    };

    if (centreId) {
      payload.centreId = centreId;
    }

    const centre = await CollectionCentre.create(payload);

    return res.status(201).json({
      success: true,
      message: 'Collection centre created successfully.',
      centre,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Update collection centre details
 * @route   PUT /api/centres/:id
 * @access  Private (Admin)
 */
const updateCentre = async (req, res, next) => {
  try {
    const centre = await CollectionCentre.findById(req.params.id);
    if (!centre) {
      return res.status(404).json({
        success: false,
        message: 'Collection centre not found.',
      });
    }

    const updatableFields = [
      'centreName',
      'centreId',
      'address',
      'city',
      'pinCode',
      'contactNumber',
      'email',
      'operatingHours',
      'acceptedCategories',
      'status',
    ];

    updatableFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        centre[field] = req.body[field];
      }
    });

    await centre.save();

    return res.status(200).json({
      success: true,
      message: 'Collection centre updated successfully.',
      centre,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Delete or deactivate a collection centre
 * @route   DELETE /api/centres/:id
 * @access  Private (Admin)
 */
const deleteCentre = async (req, res, next) => {
  try {
    const centre = await CollectionCentre.findById(req.params.id);
    if (!centre) {
      return res.status(404).json({
        success: false,
        message: 'Collection centre not found.',
      });
    }

    const linkedRequestsCount = await CollectionRequest.countDocuments({
      centreId: centre._id,
    });

    if (linkedRequestsCount > 0 || req.query.mode === 'deactivate') {
      centre.status = 'Inactive';
      await centre.save();
      return res.status(200).json({
        success: true,
        deactivated: true,
        message:
          linkedRequestsCount > 0
            ? 'Collection centre has existing request history and was deactivated instead of deleted.'
            : 'Collection centre deactivated successfully.',
        centre,
      });
    }

    await CollectionCentre.findByIdAndDelete(centre._id);
    return res.status(200).json({
      success: true,
      deactivated: false,
      message: 'Collection centre deleted permanently.',
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  getCentres,
  getCentreById,
  createCentre,
  updateCentre,
  deleteCentre,
};
