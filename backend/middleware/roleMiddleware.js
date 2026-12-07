/**
 * Restrict route access to specified user roles.
 * @param  {...string} allowedRoles
 */
const authorizeRoles = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required.',
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Access denied. Role '${req.user.role}' is not authorized to access this resource.`,
      });
    }

    return next();
  };
};

/**
 * Ensure authenticated staff user is linked to an active collection centre.
 */
const ensureStaffAssignedCentre = (req, res, next) => {
  if (!req.user || req.user.role !== 'staff') {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Staff privileges required.',
    });
  }

  if (!req.user.assignedCentre) {
    return res.status(403).json({
      success: false,
      message: 'No collection centre is assigned to your staff account. Contact an administrator.',
    });
  }

  return next();
};

module.exports = {
  authorizeRoles,
  ensureStaffAssignedCentre,
};
