const mongoose = require('mongoose');

const scheduleItemSchema = new mongoose.Schema(
  {
    eventId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Event',
      required: true,
      index: true,
    },
    day: {
      type: String,
      default: 'Day 1',
      trim: true,
    },
    time: {
      type: String,
      required: [true, 'Time is required'],
      trim: true,
    },
    endTime: {
      type: String,
      default: '',
      trim: true,
    },
    title: {
      type: String,
      required: [true, 'Session title is required'],
      trim: true,
      maxlength: 180,
    },
    description: {
      type: String,
      default: '',
      maxlength: 800,
    },
    track: {
      type: String,
      default: 'Main Stage',
      trim: true,
    },
    speakerIds: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Speaker',
      },
    ],
    order: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

scheduleItemSchema.index({ eventId: 1, day: 1, order: 1 });

module.exports = mongoose.model('ScheduleItem', scheduleItemSchema);

