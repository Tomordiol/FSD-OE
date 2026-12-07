const ALLOWED_TRANSITIONS = {
  Pending: ['Accepted', 'Rejected', 'Cancelled'],
  Accepted: ['Pickup Scheduled', 'Collected'],
  'Pickup Scheduled': ['Collected'],
  Collected: ['Completed'],
  Rejected: [],
  Completed: [],
  Cancelled: [],
};

const STAFF_ALLOWED_STATUS_UPDATES = {
  Accepted: ['Pickup Scheduled', 'Collected'],
  'Pickup Scheduled': ['Collected'],
  Collected: ['Completed'],
};

/**
 * Validate whether a transition from currentStatus to nextStatus is permitted.
 * @param {string} currentStatus
 * @param {string} nextStatus
 * @returns {boolean}
 */
const isValidTransition = (currentStatus, nextStatus) => {
  const allowed = ALLOWED_TRANSITIONS[currentStatus] || [];
  return allowed.includes(nextStatus);
};

/**
 * Validate whether staff can transition via the generic status update endpoint.
 * @param {string} currentStatus
 * @param {string} nextStatus
 * @returns {boolean}
 */
const isValidStaffStatusUpdate = (currentStatus, nextStatus) => {
  const allowed = STAFF_ALLOWED_STATUS_UPDATES[currentStatus] || [];
  return allowed.includes(nextStatus);
};

module.exports = {
  ALLOWED_TRANSITIONS,
  STAFF_ALLOWED_STATUS_UPDATES,
  isValidTransition,
  isValidStaffStatusUpdate,
};
