const User = require('../models/User');
const CollectionCentre = require('../models/CollectionCentre');
const CollectionRequest = require('../models/CollectionRequest');
const CollectionRecord = require('../models/CollectionRecord');
const StatusHistory = require('../models/StatusHistory');

/**
 * @desc    Get citizen profile
 * @route   GET /api/citizens/profile
 * @access  Private (Citizen)
 */
const getProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    return res.status(200).json({
      success: true,
      user,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Update citizen profile
 * @route   PUT /api/citizens/profile
 * @access  Private (Citizen)
 */
const updateProfile = async (req, res, next) => {
  try {
    const { name, phone, address, city, pinCode } = req.body;
    const updates = {};

    if (name !== undefined) updates.name = name;
    if (phone !== undefined) updates.phone = phone;
    if (address !== undefined) updates.address = address;
    if (city !== undefined) updates.city = city;
    if (pinCode !== undefined) updates.pinCode = pinCode;

    const updatedUser = await User.findByIdAndUpdate(
      req.user._id,
      { $set: updates },
      { new: true, runValidators: true }
    );

    return res.status(200).json({
      success: true,
      message: 'Profile updated successfully.',
      user: updatedUser,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Get all collection requests submitted by logged-in citizen + dashboard stats
 * @route   GET /api/citizens/requests
 * @access  Private (Citizen)
 */
const getMyRequests = async (req, res, next) => {
  try {
    const { status } = req.query;
    const baseFilter = { citizenId: req.user._id };
    const queryFilter = status ? { ...baseFilter, status } : baseFilter;

    const [requests, allCitizenRequests, records] = await Promise.all([
      CollectionRequest.find(queryFilter)
        .populate('centreId', 'centreName centreId city address pinCode contactNumber operatingHours')
        .populate('assignedStaff', 'name email phone')
        .sort({ createdAt: -1 }),
      CollectionRequest.find(baseFilter).select('status quantity'),
      CollectionRecord.find({ citizenId: req.user._id })
        .populate('centreId', 'centreName centreId city')
        .populate('staffId', 'name email')
        .populate('requestId', 'requestId itemName pickupAddress')
        .sort({ completionDate: -1 }),
    ]);

    const stats = {
      totalRequests: allCitizenRequests.length,
      pendingRequests: allCitizenRequests.filter((r) => r.status === 'Pending').length,
      acceptedRequests: allCitizenRequests.filter((r) =>
        ['Accepted', 'Pickup Scheduled', 'Collected'].includes(r.status)
      ).length,
      completedCollections: allCitizenRequests.filter((r) => r.status === 'Completed').length,
      rejectedRequests: allCitizenRequests.filter((r) => r.status === 'Rejected').length,
      cancelledRequests: allCitizenRequests.filter((r) => r.status === 'Cancelled').length,
    };

    return res.status(200).json({
      success: true,
      stats,
      count: requests.length,
      requests,
      records,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Get single request details + status history for logged-in citizen
 * @route   GET /api/citizens/requests/:id
 * @access  Private (Citizen)
 */
const getRequestById = async (req, res, next) => {
  try {
    const request = await CollectionRequest.findById(req.params.id)
      .populate('citizenId', 'name email phone address city pinCode')
      .populate('centreId', 'centreName centreId address city pinCode contactNumber email operatingHours')
      .populate('assignedStaff', 'name email phone');

    if (!request) {
      return res.status(404).json({
        success: false,
        message: 'Collection request not found.',
      });
    }

    if (request.citizenId._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to view this collection request.',
      });
    }

    const [statusHistory, collectionRecord] = await Promise.all([
      StatusHistory.find({ requestId: request._id })
        .populate('updatedBy', 'name role email')
        .sort({ timestamp: 1 }),
      CollectionRecord.findOne({ requestId: request._id })
        .populate('centreId', 'centreName centreId')
        .populate('staffId', 'name email'),
    ]);

    return res.status(200).json({
      success: true,
      request,
      statusHistory,
      collectionRecord,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Submit a new e-waste collection request
 * @route   POST /api/citizens/requests
 * @access  Private (Citizen)
 */
const createRequest = async (req, res, next) => {
  try {
    const {
      itemType,
      itemName,
      quantity,
      condition,
      pickupAddress,
      city,
      pinCode,
      preferredDate,
      description,
      centreId,
    } = req.body;

    const centre = await CollectionCentre.findById(centreId);
    if (!centre) {
      return res.status(404).json({
        success: false,
        message: 'Selected collection centre does not exist.',
      });
    }

    if (centre.status !== 'Active') {
      return res.status(400).json({
        success: false,
        message: 'Selected collection centre is currently inactive. Please choose an active centre.',
      });
    }

    if (!centre.acceptedCategories.includes(itemType)) {
      return res.status(400).json({
        success: false,
        message: `${centre.centreName} does not accept '${itemType}'. Accepted categories: ${centre.acceptedCategories.join(', ')}.`,
      });
    }

    const newRequest = await CollectionRequest.create({
      citizenId: req.user._id,
      centreId: centre._id,
      itemType,
      itemName,
      quantity,
      condition,
      pickupAddress,
      city,
      pinCode,
      preferredDate,
      description: description || '',
      status: 'Pending',
    });

    await StatusHistory.create({
      requestId: newRequest._id,
      updatedBy: req.user._id,
      previousStatus: null,
      newStatus: 'Pending',
      remarks: 'Collection request submitted by citizen.',
      timestamp: new Date(),
    });

    const populatedRequest = await CollectionRequest.findById(newRequest._id)
      .populate('centreId', 'centreName centreId city address pinCode contactNumber');

    return res.status(201).json({
      success: true,
      message: 'E-waste collection request submitted successfully.',
      request: populatedRequest,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Cancel a pending collection request
 * @route   PUT /api/citizens/requests/:id/cancel
 * @access  Private (Citizen)
 */
const cancelRequest = async (req, res, next) => {
  try {
    const request = await CollectionRequest.findById(req.params.id);

    if (!request) {
      return res.status(404).json({
        success: false,
        message: 'Collection request not found.',
      });
    }

    if (request.citizenId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to cancel this collection request.',
      });
    }

    if (request.status !== 'Pending') {
      return res.status(400).json({
        success: false,
        message: `Only Pending requests can be cancelled. Current status is '${request.status}'.`,
      });
    }

    const previousStatus = request.status;
    request.status = 'Cancelled';
    request.remarks = req.body.remarks?.trim() || 'Cancelled by citizen before acceptance.';
    await request.save();

    await StatusHistory.create({
      requestId: request._id,
      updatedBy: req.user._id,
      previousStatus,
      newStatus: 'Cancelled',
      remarks: request.remarks,
      timestamp: new Date(),
    });

    return res.status(200).json({
      success: true,
      message: 'Collection request cancelled successfully.',
      request,
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  getProfile,
  updateProfile,
  getMyRequests,
  getRequestById,
  createRequest,
  cancelRequest,
};
