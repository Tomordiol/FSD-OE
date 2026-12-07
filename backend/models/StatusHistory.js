const mongoose = require('mongoose');
const { REQUEST_STATUSES } = require('../utils/constants');

const statusHistorySchema = new mongoose.Schema(
  {
    requestId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'CollectionRequest',
      required: true,
      index: true,
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    previousStatus: {
      type: String,
      enum: [...REQUEST_STATUSES, null],
      default: null,
    },
    newStatus: {
      type: String,
      enum: REQUEST_STATUSES,
      required: true,
    },
    remarks: {
      type: String,
      trim: true,
      default: '',
    },
    timestamp: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: false,
  }
);

module.exports = mongoose.model('StatusHistory', statusHistorySchema);
