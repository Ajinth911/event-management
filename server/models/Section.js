const mongoose = require('mongoose');

const SECTION_TYPES = [
  'hero',
  'about',
  'speakers',
  'schedule',
  'tickets',
  'gallery',
  'sponsors',
  'faq',
  'venue',
];

const sectionSchema = new mongoose.Schema(
  {
    eventId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Event',
      required: true,
      index: true,
    },
    type: {
      type: String,
      required: true,
      enum: SECTION_TYPES,
    },
    label: {
      type: String,
      required: true,
      trim: true,
    },
    order: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
    },
    visible: {
      type: Boolean,
      default: true,
    },
    content: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
  },
  { timestamps: true }
);

sectionSchema.index({ eventId: 1, order: 1 });
sectionSchema.index({ eventId: 1, type: 1 }, { unique: true });

module.exports = mongoose.model('Section', sectionSchema);
module.exports.SECTION_TYPES = SECTION_TYPES;

