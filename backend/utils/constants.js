const ITEM_TYPES = [
  'Mobile',
  'Laptop',
  'Desktop',
  'Television',
  'Battery',
  'Printer',
  'Refrigerator',
  'Other',
];

const ITEM_CONDITIONS = [
  'Working',
  'Partially Working',
  'Damaged',
  'Non-Working',
];

const REQUEST_STATUSES = [
  'Pending',
  'Accepted',
  'Rejected',
  'Pickup Scheduled',
  'Collected',
  'Completed',
  'Cancelled',
];

const USER_ROLES = ['admin', 'citizen', 'staff'];

const CENTRE_STATUSES = ['Active', 'Inactive'];

module.exports = {
  ITEM_TYPES,
  ITEM_CONDITIONS,
  REQUEST_STATUSES,
  USER_ROLES,
  CENTRE_STATUSES,
};
