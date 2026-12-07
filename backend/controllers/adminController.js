const User = require('../models/User');
const CollectionCentre = require('../models/CollectionCentre');
const CollectionRequest = require('../models/CollectionRequest');
const CollectionRecord = require('../models/CollectionRecord');
const StatusHistory = require('../models/StatusHistory');
const { ITEM_TYPES, REQUEST_STATUSES } = require('../utils/constants');

/**
 * @desc    Get admin dashboard KPIs and recent requests
 * @route   GET /api/admin/dashboard
 * @access  Private (Admin)
 */
const getDashboard = async (req, res, next) => {
  try {
    const [
      totalCitizens,
      totalStaff,
      totalCentres,
      activeCentres,
      totalRequests,
      pendingRequests,
      completedCollections,
      itemsCollectedAgg,
      recentRequests,
    ] = await Promise.all([
      User.countDocuments({ role: 'citizen' }),
      User.countDocuments({ role: 'staff' }),
      CollectionCentre.countDocuments({}),
      CollectionCentre.countDocuments({ status: 'Active' }),
      CollectionRequest.countDocuments({}),
      CollectionRequest.countDocuments({ status: 'Pending' }),
      CollectionRecord.countDocuments({}),
      CollectionRecord.aggregate([
        { $group: { _id: null, totalQuantity: { $sum: '$quantity' } } },
      ]),
      CollectionRequest.find({})
        .populate('citizenId', 'name email')
        .populate('centreId', 'centreName centreId city')
        .populate('assignedStaff', 'name')
        .sort({ createdAt: -1 })
        .limit(8),
    ]);

    const totalItemsCollected =
      itemsCollectedAgg.length > 0 ? itemsCollectedAgg[0].totalQuantity : 0;

    return res.status(200).json({
      success: true,
      stats: {
        totalCitizens,
        totalStaff,
        totalCentres,
        activeCentres,
        totalRequests,
        pendingRequests,
        completedCollections,
        totalItemsCollected,
      },
      recentRequests,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Get all users with optional role and search filters
 * @route   GET /api/admin/users
 * @access  Private (Admin)
 */
const getUsers = async (req, res, next) => {
  try {
    const { role, search } = req.query;
    const filter = {};

    if (role && role !== 'all') {
      filter.role = role;
    }

    if (search) {
      const term = search.trim();
      filter.$or = [
        { name: { $regex: term, $options: 'i' } },
        { email: { $regex: term, $options: 'i' } },
        { city: { $regex: term, $options: 'i' } },
        { phone: { $regex: term, $options: 'i' } },
      ];
    }

    const users = await User.find(filter)
      .populate('assignedCentre', 'centreName centreId city status')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: users.length,
      users,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Create a new user (e.g., staff or admin)
 * @route   POST /api/admin/users
 * @access  Private (Admin)
 */
const createUser = async (req, res, next) => {
  try {
    const { name, email, password, phone, address, city, pinCode, role, assignedCentre } = req.body;

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'A user with this email already exists.',
      });
    }

    if (role === 'staff') {
      if (!assignedCentre) {
        return res.status(400).json({
          success: false,
          message: 'Please assign a collection centre to the staff account.',
        });
      }
      const centreExists = await CollectionCentre.findById(assignedCentre);
      if (!centreExists) {
        return res.status(404).json({
          success: false,
          message: 'Assigned collection centre not found.',
        });
      }
    }

    const created = await User.create({
      name,
      email,
      password,
      phone,
      address: address || '',
      city: city || '',
      pinCode: pinCode || '',
      role,
      assignedCentre: role === 'staff' ? assignedCentre : null,
    });

    const user = await User.findById(created._id).populate(
      'assignedCentre',
      'centreName centreId city status'
    );

    return res.status(201).json({
      success: true,
      message: `${role.charAt(0).toUpperCase() + role.slice(1)} account created successfully.`,
      user,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Update user role, status, or assigned centre
 * @route   PUT /api/admin/users/:id
 * @access  Private (Admin)
 */
const updateUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.',
      });
    }

    const { name, phone, address, city, pinCode, role, assignedCentre, isActive } = req.body;

    if (
      user._id.toString() === req.user._id.toString() &&
      ((role && role !== 'admin') || isActive === false)
    ) {
      return res.status(400).json({
        success: false,
        message: 'You cannot demote or deactivate your own administrator account.',
      });
    }

    const targetRole = role || user.role;
    if (targetRole === 'staff') {
      const targetCentre = assignedCentre !== undefined ? assignedCentre : user.assignedCentre;
      if (!targetCentre) {
        return res.status(400).json({
          success: false,
          message: 'Staff users must be assigned to a collection centre.',
        });
      }
      const centre = await CollectionCentre.findById(targetCentre);
      if (!centre) {
        return res.status(404).json({
          success: false,
          message: 'Assigned collection centre does not exist.',
        });
      }
      user.assignedCentre = targetCentre;
    } else {
      user.assignedCentre = null;
    }

    if (name !== undefined) user.name = name;
    if (phone !== undefined) user.phone = phone;
    if (address !== undefined) user.address = address;
    if (city !== undefined) user.city = city;
    if (pinCode !== undefined) user.pinCode = pinCode;
    if (role !== undefined) user.role = role;
    if (isActive !== undefined) user.isActive = isActive;

    await user.save();

    const updated = await User.findById(user._id).populate(
      'assignedCentre',
      'centreName centreId city status'
    );

    return res.status(200).json({
      success: true,
      message: 'User updated successfully.',
      user: updated,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Delete a user
 * @route   DELETE /api/admin/users/:id
 * @access  Private (Admin)
 */
const deleteUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.',
      });
    }

    if (user._id.toString() === req.user._id.toString()) {
      return res.status(400).json({
        success: false,
        message: 'You cannot delete your own administrator account.',
      });
    }

    const hasRequests = await CollectionRequest.countDocuments({
      $or: [{ citizenId: user._id }, { assignedStaff: user._id }],
    });

    if (hasRequests > 0) {
      user.isActive = false;
      await user.save();
      return res.status(200).json({
        success: true,
        deactivated: true,
        message:
          'User has existing collection history and was deactivated instead of permanently deleted.',
      });
    }

    await User.findByIdAndDelete(user._id);
    return res.status(200).json({
      success: true,
      deactivated: false,
      message: 'User deleted successfully.',
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    View all collection requests with filters (status, city, date, search)
 * @route   GET /api/admin/requests
 * @access  Private (Admin)
 */
const getAllRequests = async (req, res, next) => {
  try {
    const { status, city, startDate, endDate, centreId, search } = req.query;
    const filter = {};

    if (status && status !== 'all') {
      filter.status = status;
    }

    if (city) {
      filter.city = { $regex: city.trim(), $options: 'i' };
    }

    if (centreId && centreId !== 'all') {
      filter.centreId = centreId;
    }

    if (startDate || endDate) {
      filter.createdAt = {};
      if (startDate) {
        filter.createdAt.$gte = new Date(startDate);
      }
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        filter.createdAt.$lte = end;
      }
    }

    if (search) {
      const term = search.trim();
      filter.$or = [
        { requestId: { $regex: term, $options: 'i' } },
        { itemName: { $regex: term, $options: 'i' } },
        { itemType: { $regex: term, $options: 'i' } },
        { city: { $regex: term, $options: 'i' } },
      ];
    }

    const requests = await CollectionRequest.find(filter)
      .populate('citizenId', 'name email phone')
      .populate('centreId', 'centreName centreId city')
      .populate('assignedStaff', 'name email')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: requests.length,
      requests,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Get single collection request details + status history (Admin)
 * @route   GET /api/admin/requests/:id
 * @access  Private (Admin)
 */
const getAdminRequestById = async (req, res, next) => {
  try {
    const request = await CollectionRequest.findById(req.params.id)
      .populate('citizenId', 'name email phone address city pinCode')
      .populate('centreId', 'centreName centreId address city pinCode contactNumber')
      .populate('assignedStaff', 'name email phone');

    if (!request) {
      return res.status(404).json({
        success: false,
        message: 'Collection request not found.',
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
 * @desc    Get all permanent collection records
 * @route   GET /api/admin/records
 * @access  Private (Admin)
 */
const getAllRecords = async (req, res, next) => {
  try {
    const records = await CollectionRecord.find({})
      .populate('requestId', 'requestId itemName city pinCode')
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

/**
 * @desc    Get detailed analytics for Admin charts & staff activity monitoring
 * @route   GET /api/admin/statistics
 * @access  Private (Admin)
 */
const getStatistics = async (req, res, next) => {
  try {
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
    sixMonthsAgo.setDate(1);
    sixMonthsAgo.setHours(0, 0, 0, 0);

    const [
      monthlyRequestsAgg,
      monthlyRecordsAgg,
      categoryAgg,
      statusAgg,
      centrePerfAgg,
      staffUsers,
      staffUpdatesAgg,
      staffRecordsAgg,
    ] = await Promise.all([
      CollectionRequest.aggregate([
        { $match: { createdAt: { $gte: sixMonthsAgo } } },
        {
          $group: {
            _id: {
              year: { $year: '$createdAt' },
              month: { $month: '$createdAt' },
            },
            totalRequests: { $sum: 1 },
          },
        },
        { $sort: { '_id.year': 1, '_id.month': 1 } },
      ]),
      CollectionRecord.aggregate([
        { $match: { completionDate: { $gte: sixMonthsAgo } } },
        {
          $group: {
            _id: {
              year: { $year: '$completionDate' },
              month: { $month: '$completionDate' },
            },
            completedCount: { $sum: 1 },
            itemsCollected: { $sum: '$quantity' },
          },
        },
        { $sort: { '_id.year': 1, '_id.month': 1 } },
      ]),
      CollectionRequest.aggregate([
        {
          $group: {
            _id: '$itemType',
            count: { $sum: 1 },
            totalQuantity: { $sum: '$quantity' },
          },
        },
      ]),
      CollectionRequest.aggregate([
        {
          $group: {
            _id: '$status',
            count: { $sum: 1 },
          },
        },
      ]),
      CollectionRequest.aggregate([
        {
          $group: {
            _id: '$centreId',
            totalRequests: { $sum: 1 },
            completedRequests: {
              $sum: { $cond: [{ $eq: ['$status', 'Completed'] }, 1, 0] },
            },
            pendingRequests: {
              $sum: { $cond: [{ $eq: ['$status', 'Pending'] }, 1, 0] },
            },
          },
        },
        {
          $lookup: {
            from: 'collectioncentres',
            localField: '_id',
            foreignField: '_id',
            as: 'centre',
          },
        },
        { $unwind: '$centre' },
        {
          $project: {
            centreName: '$centre.centreName',
            centreId: '$centre.centreId',
            city: '$centre.city',
            totalRequests: 1,
            completedRequests: 1,
            pendingRequests: 1,
          },
        },
      ]),
      User.find({ role: 'staff' }).populate('assignedCentre', 'centreName centreId city'),
      StatusHistory.aggregate([
        {
          $group: {
            _id: '$updatedBy',
            actionsCount: { $sum: 1 },
            lastActionAt: { $max: '$timestamp' },
          },
        },
      ]),
      CollectionRecord.aggregate([
        {
          $group: {
            _id: '$staffId',
            completedRecords: { $sum: 1 },
            itemsProcessed: { $sum: '$quantity' },
          },
        },
      ]),
    ]);

    // Build chronological 6-month series
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const monthlyCollections = [];
    for (let i = 5; i >= 0; i -= 1) {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      const yr = d.getFullYear();
      const mo = d.getMonth() + 1;
      const reqMatch = monthlyRequestsAgg.find((m) => m._id.year === yr && m._id.month === mo);
      const recMatch = monthlyRecordsAgg.find((m) => m._id.year === yr && m._id.month === mo);
      monthlyCollections.push({
        month: `${monthNames[mo - 1]} ${yr}`,
        totalRequests: reqMatch ? reqMatch.totalRequests : 0,
        completedCount: recMatch ? recMatch.completedCount : 0,
        itemsCollected: recMatch ? recMatch.itemsCollected : 0,
      });
    }

    const requestsByCategory = ITEM_TYPES.map((type) => {
      const match = categoryAgg.find((c) => c._id === type);
      return {
        category: type,
        count: match ? match.count : 0,
        totalQuantity: match ? match.totalQuantity : 0,
      };
    });

    const statusDistribution = REQUEST_STATUSES.map((status) => {
      const match = statusAgg.find((s) => s._id === status);
      return {
        status,
        count: match ? match.count : 0,
      };
    });

    const staffActivity = staffUsers.map((staff) => {
      const updateInfo = staffUpdatesAgg.find(
        (u) => u._id && u._id.toString() === staff._id.toString()
      );
      const recordInfo = staffRecordsAgg.find(
        (r) => r._id && r._id.toString() === staff._id.toString()
      );
      return {
        staffId: staff._id,
        name: staff.name,
        email: staff.email,
        assignedCentre: staff.assignedCentre,
        isActive: staff.isActive,
        statusUpdatesCount: updateInfo ? updateInfo.actionsCount : 0,
        lastActionAt: updateInfo ? updateInfo.lastActionAt : null,
        completedCollections: recordInfo ? recordInfo.completedRecords : 0,
        itemsProcessed: recordInfo ? recordInfo.itemsProcessed : 0,
      };
    });

    return res.status(200).json({
      success: true,
      monthlyCollections,
      requestsByCategory,
      statusDistribution,
      centrePerformance: centrePerfAgg,
      staffActivity,
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  getDashboard,
  getUsers,
  createUser,
  updateUser,
  deleteUser,
  getAllRequests,
  getAdminRequestById,
  getAllRecords,
  getStatistics,
};
