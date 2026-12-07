const CollectionRequest = require('../models/CollectionRequest');
const CollectionRecord = require('../models/CollectionRecord');
const StatusHistory = require('../models/StatusHistory');
const {
  isValidTransition,
  isValidStaffStatusUpdate,
} = require('../utils/statusTransitions');

const extractCentreId = (assignedCentre) => {
  if (!assignedCentre) return null;
  return assignedCentre._id ? assignedCentre._id.toString() : assignedCentre.toString();
};

/**
 * @desc    Get requests assigned to staff member's collection centre
 * @route   GET /api/staff/requests
 * @access  Private (Staff)
 */
const getAssignedRequests = async (req, res, next) => {
  try {
    const staffCentreId = extractCentreId(req.user.assignedCentre);
    const { status } = req.query;

    const filter = { centreId: staffCentreId };
    if (status && status !== 'all') {
      filter.status = status;
    }

    const [requests, allCentreRequests] = await Promise.all([
      CollectionRequest.find(filter)
        .populate('citizenId', 'name email phone address city pinCode')
        .populate('centreId', 'centreName centreId city address')
        .populate('assignedStaff', 'name email')
        .sort({ createdAt: -1 }),
      CollectionRequest.find({ centreId: staffCentreId }).select('status'),
    ]);

    const stats = {
      totalIncoming: allCentreRequests.length,
      pendingRequests: allCentreRequests.filter((r) => r.status === 'Pending').length,
      acceptedRequests: allCentreRequests.filter((r) =>
        ['Accepted', 'Pickup Scheduled', 'Collected'].includes(r.status)
      ).length,
      completedCollections: allCentreRequests.filter((r) => r.status === 'Completed').length,
      rejectedRequests: allCentreRequests.filter((r) => r.status === 'Rejected').length,
    };

    return res.status(200).json({
      success: true,
      stats,
      count: requests.length,
      requests,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Get single request details for assigned centre staff
 * @route   GET /api/staff/requests/:id
 * @access  Private (Staff)
 */
const getStaffRequestById = async (req, res, next) => {
  try {
    const staffCentreId = extractCentreId(req.user.assignedCentre);
    const request = await CollectionRequest.findById(req.params.id)
      .populate('citizenId', 'name email phone address city pinCode')
      .populate('centreId', 'centreName centreId address city pinCode contactNumber operatingHours')
      .populate('assignedStaff', 'name email phone');

    if (!request) {
      return res.status(404).json({
        success: false,
        message: 'Collection request not found.',
      });
    }

    if (request.centreId._id.toString() !== staffCentreId) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. This request does not belong to your assigned collection centre.',
      });
    }

    const [statusHistory, collectionRecord] = await Promise.all([
      StatusHistory.find({ requestId: request._id })
        .populate('updatedBy', 'name role email')
        .sort({ timestamp: 1 }),
      CollectionRecord.findOne({ requestId: request._id }),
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
 * @desc    Accept a pending collection request
 * @route   PUT /api/staff/requests/:id/accept
 * @access  Private (Staff)
 */
const acceptRequest = async (req, res, next) => {
  try {
    const staffCentreId = extractCentreId(req.user.assignedCentre);
    const request = await CollectionRequest.findById(req.params.id);

    if (!request) {
      return res.status(404).json({
        success: false,
        message: 'Collection request not found.',
      });
    }

    if (request.centreId.toString() !== staffCentreId) {
      return res.status(403).json({
        success: false,
        message: 'You can only manage requests assigned to your collection centre.',
      });
    }

    if (!isValidTransition(request.status, 'Accepted')) {
      return res.status(400).json({
        success: false,
        message: `Cannot accept request with current status '${request.status}'.`,
      });
    }

    const previousStatus = request.status;
    request.status = 'Accepted';
    request.assignedStaff = req.user._id;
    request.remarks = req.body.remarks?.trim() || 'Request accepted by collection centre staff.';
    await request.save();

    await StatusHistory.create({
      requestId: request._id,
      updatedBy: req.user._id,
      previousStatus,
      newStatus: 'Accepted',
      remarks: request.remarks,
      timestamp: new Date(),
    });

    const populated = await CollectionRequest.findById(request._id)
      .populate('citizenId', 'name email phone')
      .populate('centreId', 'centreName centreId city')
      .populate('assignedStaff', 'name email');

    return res.status(200).json({
      success: true,
      message: 'Collection request accepted.',
      request: populated,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Reject a pending collection request
 * @route   PUT /api/staff/requests/:id/reject
 * @access  Private (Staff)
 */
const rejectRequest = async (req, res, next) => {
  try {
    const staffCentreId = extractCentreId(req.user.assignedCentre);
    const request = await CollectionRequest.findById(req.params.id);

    if (!request) {
      return res.status(404).json({
        success: false,
        message: 'Collection request not found.',
      });
    }

    if (request.centreId.toString() !== staffCentreId) {
      return res.status(403).json({
        success: false,
        message: 'You can only manage requests assigned to your collection centre.',
      });
    }

    if (!isValidTransition(request.status, 'Rejected')) {
      return res.status(400).json({
        success: false,
        message: `Cannot reject request with current status '${request.status}'.`,
      });
    }

    const previousStatus = request.status;
    request.status = 'Rejected';
    request.assignedStaff = req.user._id;
    request.remarks = req.body.remarks.trim();
    await request.save();

    await StatusHistory.create({
      requestId: request._id,
      updatedBy: req.user._id,
      previousStatus,
      newStatus: 'Rejected',
      remarks: request.remarks,
      timestamp: new Date(),
    });

    const populated = await CollectionRequest.findById(request._id)
      .populate('citizenId', 'name email phone')
      .populate('centreId', 'centreName centreId city')
      .populate('assignedStaff', 'name email');

    return res.status(200).json({
      success: true,
      message: 'Collection request rejected.',
      request: populated,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Update request status (Pickup Scheduled -> Collected -> Completed)
 * @route   PUT /api/staff/requests/:id/status
 * @access  Private (Staff)
 */
const updateRequestStatus = async (req, res, next) => {
  try {
    const staffCentreId = extractCentreId(req.user.assignedCentre);
    const { status: nextStatus, remarks } = req.body;

    const request = await CollectionRequest.findById(req.params.id);
    if (!request) {
      return res.status(404).json({
        success: false,
        message: 'Collection request not found.',
      });
    }

    if (request.centreId.toString() !== staffCentreId) {
      return res.status(403).json({
        success: false,
        message: 'You can only update requests assigned to your collection centre.',
      });
    }

    if (!isValidStaffStatusUpdate(request.status, nextStatus)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status transition from '${request.status}' to '${nextStatus}'.`,
      });
    }

    const previousStatus = request.status;
    request.status = nextStatus;
    request.assignedStaff = req.user._id;
    if (remarks !== undefined && remarks.trim() !== '') {
      request.remarks = remarks.trim();
    }
    await request.save();

    const now = new Date();
    await StatusHistory.create({
      requestId: request._id,
      updatedBy: req.user._id,
      previousStatus,
      newStatus: nextStatus,
      remarks: remarks?.trim() || `Status updated to ${nextStatus}.`,
      timestamp: now,
    });

    let collectionRecord = null;
    if (nextStatus === 'Completed') {
      const existingRecord = await CollectionRecord.findOne({ requestId: request._id });
      if (!existingRecord) {
        const collectedLog = await StatusHistory.findOne({
          requestId: request._id,
          newStatus: 'Collected',
        }).sort({ timestamp: -1 });

        collectionRecord = await CollectionRecord.create({
          requestId: request._id,
          citizenId: request.citizenId,
          centreId: request.centreId,
          staffId: req.user._id,
          itemType: request.itemType,
          itemName: request.itemName,
          quantity: request.quantity,
          collectionDate: collectedLog ? collectedLog.timestamp : now,
          completionDate: now,
          finalStatus: 'Completed',
          remarks: request.remarks || 'Completed and logged as permanent collection record.',
        });
      } else {
        collectionRecord = existingRecord;
      }
    }

    const populated = await CollectionRequest.findById(request._id)
      .populate('citizenId', 'name email phone')
      .populate('centreId', 'centreName centreId city')
      .populate('assignedStaff', 'name email');

    return res.status(200).json({
      success: true,
      message: `Request status updated to '${nextStatus}'.`,
      request: populated,
      ...(collectionRecord ? { collectionRecord } : {}),
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Get permanent completed collection records for staff's assigned centre
 * @route   GET /api/staff/records
 * @access  Private (Staff)
 */
const getStaffRecords = async (req, res, next) => {
  try {
    const staffCentreId = extractCentreId(req.user.assignedCentre);
    const records = await CollectionRecord.find({ centreId: staffCentreId })
      .populate('requestId', 'requestId itemName pickupAddress city pinCode')
      .populate('citizenId', 'name email phone')
      .populate('centreId', 'centreName centreId city')
      .populate('staffId', 'name email')
      .sort({ completionDate: -1 });

    return res.status(200).json({
      success: true,
      count: records.length,
      records,
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  getAssignedRequests,
  getStaffRequestById,
  acceptRequest,
  rejectRequest,
  updateRequestStatus,
  getStaffRecords,
};
