const mongoose = require('mongoose');

const speakerSchema = new mongoose.Schema(
  {
    eventId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Event',
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: [true, 'Speaker name is required'],
      trim: true,
      maxlength: 120,
    },
    role: {
      type: String,
      required: [true, 'Speaker role is required'],
      trim: true,
      maxlength: 160,
    },
    company: {
      type: String,
      default: '',
      trim: true,
    },
    bio: {
      type: String,
      default: '',
      maxlength: 1000,
    },
    avatar: {
      type: String,
      default: '',
    },
    socials: {
      twitter: { type: String, default: '' },
      linkedin: { type: String, default: '' },
      website: { type: String, default: '' },
    },
    order: {
      type: Number,
      default: 0,
    },
    featured: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

speakerSchema.index({ eventId: 1, order: 1 });

module.exports = mongoose.model('Speaker', speakerSchema);

