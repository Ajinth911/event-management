const mongoose = require('mongoose');

const themeSettingsSchema = new mongoose.Schema(
  {
    singletonKey: {
      type: String,
      default: 'global',
      unique: true,
    },

    // Accent & Brand Colors
    primaryColor: { type: String, default: '#7C3AED' },
    secondaryColor: { type: String, default: '#3B82F6' },

    // Button Styling (Solo Solid Color OR Gradient)
    buttonStyle: {
      type: String,
      enum: ['gradient', 'solid'],
      default: 'gradient',
    },
    buttonColor: { type: String, default: '#7C3AED' },
    buttonGradientStart: { type: String, default: '#9333EA' },
    buttonGradientEnd: { type: String, default: '#3B82F6' },
    buttonGradientAngle: { type: String, default: '90deg' },
    buttonTextColor: { type: String, default: '#FFFFFF' },
    buttonRadius: { type: String, default: '12px' },

    // Global Page Background (Solid Color OR Gradient OR Background Image)
    bgType: {
      type: String,
      enum: ['solid', 'gradient', 'image'],
      default: 'solid',
    },
    bgColor: { type: String, default: '#FFFFFF' },
    bgGradientStart: { type: String, default: '#FAF8FF' },
    bgGradientEnd: { type: String, default: '#EEF2FF' },
    bgGradientAngle: { type: String, default: '180deg' },
    bgImageUrl: { type: String, default: '' },
    bgImageOverlay: { type: String, default: '#0F172A' },
    bgImageOverlayOpacity: { type: Number, default: 0.45, min: 0, max: 0.95 },
    bgImageFixed: { type: Boolean, default: false },
    surfaceColor: { type: String, default: '#FFFFFF' },

    // Hero Background (Default Mesh OR Solid OR Gradient OR Image)
    heroBgType: {
      type: String,
      enum: ['mesh', 'solid', 'gradient', 'image'],
      default: 'mesh',
    },
    heroBgColor: { type: String, default: '#FAF8FF' },
    heroBgGradientStart: { type: String, default: '#F5F3FF' },
    heroBgGradientEnd: { type: String, default: '#DBEAFE' },
    heroBgGradientAngle: { type: String, default: '135deg' },
    heroBgImageUrl: { type: String, default: '' },
    heroBgOverlayOpacity: { type: Number, default: 0.35, min: 0, max: 0.95 },

    // Text & Typography Colors
    textColor: { type: String, default: '#0F172A' },
    textSecondaryColor: { type: String, default: '#475569' },
    textMutedColor: { type: String, default: '#64748B' },
    fontFamily: {
      type: String,
      default: "'Plus Jakarta Sans', 'Inter', sans-serif",
    },
    headingFontFamily: {
      type: String,
      default: "'Plus Jakarta Sans', 'Space Grotesk', 'Inter', sans-serif",
    },
    fontScale: {
      type: String,
      enum: ['compact', 'standard', 'large'],
      default: 'standard',
    },

    defaultMode: {
      type: String,
      enum: ['light', 'dark'],
      default: 'light',
    },
    logoUrl: { type: String, default: '' },
    faviconUrl: { type: String, default: '' },

    // General Site Settings & SEO & SMTP
    siteName: { type: String, default: 'EventVibe Hub' },
    brandTagline: {
      type: String,
      default: 'The ultimate gathering for creatives, builders, and visionaries.',
    },
    contactEmail: { type: String, default: 'contact@vibe2026.in' },
    contactPhone: { type: String, default: '+91 98200 12345' },
    socialLinks: {
      instagram: { type: String, default: 'https://instagram.com' },
      twitter: { type: String, default: 'https://twitter.com' },
      linkedin: { type: String, default: 'https://linkedin.com' },
    },
    seo: {
      title: { type: String, default: 'VIBE 2026 — The Future of Digital Design' },
      description: {
        type: String,
        default:
          'Join industry leaders, designers, and engineers at VIBE 2026 in Mumbai for three days of keynotes, hands-on workshops, and networking.',
      },
      ogImage: { type: String, default: '/images/hero-wave.png' },
    },
    smtp: {
      host: { type: String, default: '' },
      port: { type: Number, default: 587 },
      user: { type: String, default: '' },
      pass: { type: String, default: '' },
      from: { type: String, default: 'EventVibe Hub <no-reply@vibe2026.in>' },
      secure: { type: Boolean, default: false },
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('ThemeSettings', themeSettingsSchema);
