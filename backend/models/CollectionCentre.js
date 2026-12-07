const mongoose = require('mongoose');
const { ITEM_TYPES, CENTRE_STATUSES } = require('../utils/constants');
const { generateBusinessId } = require('../utils/idGenerator');

const collectionCentreSchema = new mongoose.Schema(
  {
    centreName: {
      type: String,
      required: [true, 'Collection centre name is required'],
      trim: true,
    },
    centreId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      default: () => generateBusinessId('EWC-CTR'),
    },
    address: {
      type: String,
      required: [true, 'Address is required'],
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
    contactNumber: {
      type: String,
      required: [true, 'Contact number is required'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      lowercase: true,
      trim: true,
    },
    operatingHours: {
      type: String,
      required: [true, 'Operating hours are required'],
      trim: true,
      default: 'Mon - Sat: 9:00 AM - 6:00 PM',
    },
    acceptedCategories: {
      type: [
        {
          type: String,
          enum: ITEM_TYPES,
        },
      ],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length > 0,
        message: 'At least one accepted e-waste category is required',
      },
    },
    status: {
      type: String,
      enum: CENTRE_STATUSES,
      default: 'Active',
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: false,
  }
);

collectionCentreSchema.index({ city: 1, pinCode: 1, status: 1 });

module.exports = mongoose.model('CollectionCentre', collectionCentreSchema);
