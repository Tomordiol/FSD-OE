const mongoose = require('mongoose');
const {
  ITEM_TYPES,
  ITEM_CONDITIONS,
  REQUEST_STATUSES,
} = require('../utils/constants');
const { generateBusinessId } = require('../utils/idGenerator');

const collectionRequestSchema = new mongoose.Schema(
  {
    requestId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      default: () => generateBusinessId('REQ'),
    },
    citizenId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    centreId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'CollectionCentre',
      required: true,
    },
    itemType: {
      type: String,
      enum: ITEM_TYPES,
      required: [true, 'Electronic item type is required'],
    },
    itemName: {
      type: String,
      required: [true, 'Item name is required'],
      trim: true,
    },
    quantity: {
      type: Number,
      required: [true, 'Quantity is required'],
      min: [1, 'Quantity must be at least 1'],
    },
    condition: {
      type: String,
      enum: ITEM_CONDITIONS,
      required: [true, 'Item condition is required'],
    },
    pickupAddress: {
      type: String,
      required: [true, 'Pickup address is required'],
      trim: true,
    },
    city: {
      type: String,
      required: [true, 'City is required'],
      trim: true,
    },
    pinCode: {
      type: String,
      required: [true, 'PIN code is required'],
      trim: true,
    },
    preferredDate: {
      type: Date,
      required: [true, 'Preferred collection date is required'],
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    status: {
      type: String,
      enum: REQUEST_STATUSES,
      default: 'Pending',
    },
    assignedStaff: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    remarks: {
      type: String,
      trim: true,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

collectionRequestSchema.index({ citizenId: 1, status: 1, createdAt: -1 });
collectionRequestSchema.index({ centreId: 1, status: 1, createdAt: -1 });

module.exports = mongoose.model('CollectionRequest', collectionRequestSchema);
