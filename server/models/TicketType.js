const mongoose = require('mongoose');

const ticketTypeSchema = new mongoose.Schema(
  {
    eventId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Event',
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: [true, 'Ticket tier name is required'],
      trim: true,
      maxlength: 100,
    },
    description: {
      type: String,
      default: '',
      maxlength: 400,
    },
    price: {
      type: Number,
      required: [true, 'Ticket price is required'],
      min: [0, 'Price cannot be negative'],
    },
    earlyBirdPrice: {
      type: Number,
      default: null,
      min: [0, 'Early bird price cannot be negative'],
    },
    earlyBirdEndDate: {
      type: Date,
      default: null,
    },
    currency: {
      type: String,
      default: 'INR',
      enum: ['INR'],
    },
    gstPercent: {
      type: Number,
      default: 18,
      min: [0, 'GST cannot be negative'],
      max: [100, 'GST cannot exceed 100%'],
    },
    seatLimit: {
      type: Number,
      required: [true, 'Seat limit is required'],
      min: [0, 'Seat limit cannot be negative'],
    },
    soldCount: {
      type: Number,
      default: 0,
      min: [0, 'Sold count cannot be negative'],
    },
    maxPerOrder: {
      type: Number,
      default: 10,
      min: 1,
      max: 50,
    },
    features: {
      type: [String],
      default: [],
    },
    isPopular: {
      type: Boolean,
      default: false,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    saleStartDate: {
      type: Date,
      default: null,
    },
    saleEndDate: {
      type: Date,
      default: null,
    },
    order: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

ticketTypeSchema.index({ eventId: 1, order: 1 });

ticketTypeSchema.virtual('seatsLeft').get(function () {
  return Math.max(0, this.seatLimit - this.soldCount);
});

ticketTypeSchema.virtual('isSoldOut').get(function () {
  return this.soldCount >= this.seatLimit;
});

ticketTypeSchema.virtual('effectivePrice').get(function () {
  if (
    this.earlyBirdPrice !== null &&
    this.earlyBirdPrice !== undefined &&
    this.earlyBirdEndDate &&
    new Date() <= new Date(this.earlyBirdEndDate)
  ) {
    return this.earlyBirdPrice;
  }
  return this.price;
});

module.exports = mongoose.model('TicketType', ticketTypeSchema);

