const mongoose = require('mongoose');

const FIELD_TYPES = [
  'text',
  'email',
  'phone',
  'number',
  'dropdown',
  'checkbox',
  'textarea',
  'file',
];

const formFieldSchema = new mongoose.Schema(
  {
    eventId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Event',
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: [true, 'Field key name is required'],
      trim: true,
    },
    label: {
      type: String,
      required: [true, 'Field label is required'],
      trim: true,
    },
    type: {
      type: String,
      enum: FIELD_TYPES,
      required: true,
      default: 'text',
    },
    placeholder: {
      type: String,
      default: '',
    },
    required: {
      type: Boolean,
      default: false,
    },
    options: {
      type: [String],
      default: [],
    },
    validationRegex: {
      type: String,
      default: '',
    },
    helperText: {
      type: String,
      default: '',
    },
    width: {
      type: String,
      enum: ['half', 'full'],
      default: 'half',
    },
    order: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

formFieldSchema.index({ eventId: 1, order: 1 });
formFieldSchema.index({ eventId: 1, name: 1 }, { unique: true });

module.exports = mongoose.model('FormField', formFieldSchema);
module.exports.FIELD_TYPES = FIELD_TYPES;

