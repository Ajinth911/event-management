const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Event title is required'],
      trim: true,
      maxlength: [160, 'Event title cannot exceed 160 characters'],
    },
    slug: {
      type: String,
      required: [true, 'Event slug is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[a-z0-9-]+$/, 'Slug may only contain lowercase letters, numbers, and hyphens'],
    },
    brandLabel: {
      type: String,
      default: 'VIBE 2026',
      trim: true,
    },
    subtitle: {
      type: String,
      default: '',
      trim: true,
      maxlength: [400, 'Subtitle cannot exceed 400 characters'],
    },
    description: {
      type: String,
      default: '',
    },
    dateDisplay: {
      type: String,
      default: 'Dec 18-20, 2026',
      trim: true,
    },
    startDate: {
      type: Date,
      required: [true, 'Event start date is required'],
    },
    endDate: {
      type: Date,
      required: [true, 'Event end date is required'],
    },
    timeDisplay: {
      type: String,
      default: '09:00 AM – 06:00 PM IST',
      trim: true,
    },
    venueName: {
      type: String,
      default: 'Jio World Convention Centre',
      trim: true,
    },
    venueAddress: {
      type: String,
      default: 'G Block, Bandra Kurla Complex, Mumbai, Maharashtra 400098',
      trim: true,
    },
    venueCity: {
      type: String,
      default: 'Mumbai, India',
      trim: true,
    },
    venueMapEmbedUrl: {
      type: String,
      default:
        'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3770.973672364044!2d72.86557127596566!3d19.06490488213734!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3be7c8e123f8d27b%3A0x437996b49a236a78!2sJio%20World%20Convention%20Centre!5e0!3m2!1sen!2sin!4v1700000000000!5m2!1sen!2sin',
    },
    bannerImage: {
      type: String,
      default: '/images/hero-wave.png',
    },
    status: {
      type: String,
      enum: ['draft', 'published', 'archived'],
      default: 'draft',
    },
    isLive: {
      type: Boolean,
      default: false,
    },
    themeColorOverride: {
      type: String,
      default: '',
    },
    seo: {
      title: { type: String, default: '' },
      description: { type: String, default: '' },
      ogImage: { type: String, default: '' },
    },
    totalCapacity: {
      type: Number,
      default: 5000,
      min: [1, 'Capacity must be at least 1'],
    },
  },
  { timestamps: true }
);

eventSchema.index({ isLive: 1, status: 1 });
eventSchema.index({ startDate: 1 });

module.exports = mongoose.model('Event', eventSchema);

