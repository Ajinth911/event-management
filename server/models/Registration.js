const mongoose = require('mongoose');

const registrationSchema = new mongoose.Schema(
  {
    ticketCode: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      index: true,
    },
    eventId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Event',
      required: true,
      index: true,
    },
    ticketTypeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'TicketType',
      required: true,
    },
    ticketName: {
      type: String,
      required: true,
    },
    quantity: {
      type: Number,
      required: true,
      min: [1, 'Minimum quantity is 1'],
      max: [50, 'Maximum quantity is 50'],
    },
    attendee: {
      fullName: {
        type: String,
        required: [true, 'Attendee full name is required'],
        trim: true,
      },
      email: {
        type: String,
        required: [true, 'Attendee email is required'],
        lowercase: true,
        trim: true,
        index: true,
      },
      phone: {
        type: String,
        required: [true, 'Attendee phone is required'],
        trim: true,
      },
      customFields: {
        type: mongoose.Schema.Types.Mixed,
        default: {},
      },
    },
    additionalAttendees: [
      {
        fullName: { type: String, trim: true },
        email: { type: String, lowercase: true, trim: true },
        phone: { type: String, trim: true },
        customFields: { type: mongoose.Schema.Types.Mixed, default: {} },
      },
    ],
    pricing: {
      unitPrice: { type: Number, required: true },
      subtotal: { type: Number, required: true },
      gstPercent: { type: Number, default: 18 },
      gstAmount: { type: Number, required: true },
      couponCode: { type: String, default: '' },
      discountAmount: { type: Number, default: 0 },
      totalAmount: { type: Number, required: true },
      currency: { type: String, default: 'INR' },
    },
    status: {
      type: String,
      enum: ['pending', 'paid', 'failed', 'refunded'],
      default: 'pending',
      index: true,
    },
    qrDataUrl: {
      type: String,
      default: '',
    },
    checkedIn: {
      type: Boolean,
      default: false,
      index: true,
    },
    checkedInAt: {
      type: Date,
      default: null,
    },
    checkedInBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'AdminUser',
      default: null,
    },
    emailSent: {
      type: Boolean,
      default: false,
    },
    razorpayOrderId: {
      type: String,
      default: '',
      index: true,
    },
    razorpayPaymentId: {
      type: String,
      default: '',
    },
    refundId: {
      type: String,
      default: '',
    },
    refundedAt: {
      type: Date,
      default: null,
    },
    notes: {
      type: String,
      default: '',
    },
  },
  { timestamps: true }
);

registrationSchema.index({ eventId: 1, status: 1, createdAt: -1 });
registrationSchema.index({ 'attendee.fullName': 'text', 'attendee.email': 'text', ticketCode: 'text' });

module.exports = mongoose.model('Registration', registrationSchema);

