const mongoose = require('mongoose');
const { ITEM_TYPES } = require('../utils/constants');
const { generateBusinessId } = require('../utils/idGenerator');

const collectionRecordSchema = new mongoose.Schema(
  {
    recordId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      default: () => generateBusinessId('REC'),
    },
    requestId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'CollectionRequest',
      required: true,
      unique: true,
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
    staffId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    itemType: {
      type: String,
      enum: ITEM_TYPES,
      required: true,
    },
    itemName: {
      type: String,
      trim: true,
      default: '',
    },
    quantity: {
      type: Number,
      required: true,
      min: 1,
    },
    collectionDate: {
      type: Date,
      required: true,
    },
    completionDate: {
      type: Date,
      required: true,
      default: Date.now,
    },
    finalStatus: {
      type: String,
      enum: ['Completed'],
      default: 'Completed',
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

collectionRecordSchema.index({ centreId: 1, completionDate: -1 });
collectionRecordSchema.index({ citizenId: 1, completionDate: -1 });

module.exports = mongoose.model('CollectionRecord', collectionRecordSchema);
