const Event = require('../models/Event');
const Section = require('../models/Section');
const Speaker = require('../models/Speaker');
const ScheduleItem = require('../models/ScheduleItem');
const TicketType = require('../models/TicketType');
const Coupon = require('../models/Coupon');
const FormField = require('../models/FormField');
const Registration = require('../models/Registration');
const ThemeSettings = require('../models/ThemeSettings');
const { sendTicketConfirmationEmail } = require('../utils/email');

const DEFAULT_SECTIONS = [
  {
    type: 'hero',
    label: 'Hero Banner',
    order: 0,
    visible: true,
    content: {
      ctaText: 'Secure Your Spot',
      mobileCtaText: 'Register Now',
      countdownLabel: 'Live Countdown Timer',
      showCountdown: true,
    },
  },
  {
    type: 'about',
    label: 'About the Event',
    order: 1,
    visible: true,
    content: {
      overline: 'About the Event',
      heading: 'Unleash Your Creative Potential',
      description:
        'Join thousands of designers, engineers, product leaders, and creative technologists for three transformative days of inspiring keynotes, hands-on workshops, and curated networking.',
      images: [
        'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=800&q=80',
        'https://images.unsplash.com/photo-1475721027785-f74eccf877e2?auto=format&fit=crop&w=800&q=80',
      ],
    },
  },
  {
    type: 'speakers',
    label: 'Featured Speakers',
    order: 2,
    visible: true,
    content: { overline: 'Speakers', heading: 'Featured Speakers' },
  },
  {
    type: 'schedule',
    label: 'Schedule / Timeline',
    order: 3,
    visible: true,
    content: { overline: 'Schedule', heading: 'Event Timeline' },
  },
  {
    type: 'tickets',
    label: 'Tickets & Pricing',
    order: 4,
    visible: true,
    content: { overline: 'Pricing Cards', heading: 'Choose Your Pass' },
  },
  {
    type: 'gallery',
    label: 'Gallery Grid',
    order: 5,
    visible: true,
    content: {
      overline: 'Moments',
      heading: 'Gallery Grid',
      images: [
        { url: 'https://images.unsplash.com/photo-1515187029135-18ee286d815b?auto=format&fit=crop&w=900&q=80', caption: 'Opening Keynote Arena' },
        { url: 'https://images.unsplash.com/photo-1523580494863-6f3031224c94?auto=format&fit=crop&w=900&q=80', caption: 'Live Design Critique' },
        { url: 'https://images.unsplash.com/photo-1556761175-5973dc0f32e7?auto=format&fit=crop&w=900&q=80', caption: 'Interactive Workshop Lab' },
        { url: 'https://images.unsplash.com/photo-1528605248644-14dd04022da1?auto=format&fit=crop&w=900&q=80', caption: 'Community Mixer' },
        { url: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=900&q=80', caption: 'Founder Roundtable' },
        { url: 'https://images.unsplash.com/photo-1531058020387-3be344556be6?auto=format&fit=crop&w=900&q=80', caption: 'Evening Showcase' },
      ],
    },
  },
  {
    type: 'sponsors',
    label: 'Sponsors',
    order: 6,
    visible: true,
    content: {
      overline: 'Sponsor Logo Strip',
      heading: 'Partnered with Industry Leaders',
      sponsors: [
        { name: 'Spotify', tier: 'Platinum' },
        { name: 'Shopify', tier: 'Platinum' },
        { name: 'Microsoft', tier: 'Gold' },
        { name: 'Adobe', tier: 'Gold' },
        { name: 'Figma', tier: 'Gold' },
        { name: 'Vercel', tier: 'Community' },
      ],
    },
  },
  {
    type: 'faq',
    label: 'FAQs',
    order: 7,
    visible: true,
    content: {
      overline: 'FAQ Accordion',
      heading: 'Frequently Asked Questions',
      items: [
        {
          question: 'What is the refund and cancellation policy?',
          answer: 'Tickets are 100% refundable up to 14 days prior to the event start date. Refunds are processed back to your original payment method via Razorpay within 5–7 business days.',
        },
        {
          question: 'Where is the venue located and how do I reach it?',
          answer: 'The event is hosted at Jio World Convention Centre, Bandra Kurla Complex (BKC), Mumbai. Ample valet parking and metro connectivity are available on-site.',
        },
        {
          question: 'How does ticketing and check-in work?',
          answer: 'Immediately after payment you receive an instant QR e-ticket on screen and via email. Present the QR code at the registration desk for contactless 3-second check-in.',
        },
      ],
    },
  },
  {
    type: 'venue',
    label: 'Venue & Map',
    order: 8,
    visible: true,
    content: {
      overline: 'Venue',
      heading: 'Venue & Getting There',
      highlights: ['Valet & Underground Parking', 'High-Speed Event Wi-Fi', 'Wheelchair Accessible'],
    },
  },
];

const DEFAULT_FORM_FIELDS = [
  {
    name: 'jobRole',
    label: 'Job Role',
    type: 'dropdown',
    placeholder: 'Select Role',
    required: true,
    options: ['Product Designer', 'Frontend Engineer', 'Creative Director', 'Founder / CEO', 'Student', 'Other'],
    width: 'half',
    order: 0,
  },
  {
    name: 'company',
    label: 'Company / Organization',
    type: 'text',
    placeholder: 'e.g., Acme Studio',
    required: false,
    width: 'half',
    order: 1,
  },
];

// ============================================================================
// DASHBOARD ANALYTICS
// ============================================================================
exports.getDashboardStats = async (req, res, next) => {
  try {
    const days = Math.min(90, Math.max(7, Number(req.query.days) || 30));
    const sinceDate = new Date();
    sinceDate.setDate(sinceDate.getDate() - days);

    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    const twoWeeksAgo = new Date();
    twoWeeksAgo.setDate(twoWeeksAgo.getDate() - 14);

    const [
      totalRegistrations,
      paidRegs,
      recentRegs,
      events,
      ticketsAgg,
      thisWeekCount,
      lastWeekCount,
      trendAgg,
    ] = await Promise.all([
      Registration.countDocuments(),
      Registration.find({ status: 'paid' }).select('pricing.totalAmount quantity createdAt').lean(),
      Registration.find()
        .sort({ createdAt: -1 })
        .limit(6)
        .populate('eventId', 'title brandLabel')
        .lean(),
      Event.find().select('status isLive totalCapacity').lean(),
      TicketType.aggregate([
        {
          $group: {
            _id: null,
            totalSold: { $sum: '$soldCount' },
            totalLimit: { $sum: '$seatLimit' },
          },
        },
      ]),
      Registration.countDocuments({ createdAt: { $gte: weekAgo } }),
      Registration.countDocuments({ createdAt: { $gte: twoWeeksAgo, $lt: weekAgo } }),
      Registration.aggregate([
        { $match: { createdAt: { $gte: sinceDate } } },
        {
          $group: {
            _id: {
              $dateToString: { format: '%Y-%m-%d', date: '$createdAt' },
            },
            registrations: { $sum: 1 },
            paidCount: {
              $sum: { $cond: [{ $eq: ['$status', 'paid'] }, 1, 0] },
            },
            revenue: {
              $sum: { $cond: [{ $eq: ['$status', 'paid'] }, '$pricing.totalAmount', 0] },
            },
          },
        },
        { $sort: { _id: 1 } },
      ]),
    ]);

    const totalRevenue = paidRegs.reduce((sum, r) => sum + (r.pricing?.totalAmount || 0), 0);
    const ticketsSold = ticketsAgg[0]?.totalSold || paidRegs.reduce((s, r) => s + (r.quantity || 1), 0);
    const totalCapacity = ticketsAgg[0]?.totalLimit || 5000;
    const activeEvents = events.filter((e) => e.status === 'published').length;

    const growthPercent =
      lastWeekCount > 0
        ? Number((((thisWeekCount - lastWeekCount) / lastWeekCount) * 100).toFixed(1))
        : 12.4;

    res.json({
      success: true,
      data: {
        stats: {
          totalRegistrations,
          totalRevenue: Number(totalRevenue.toFixed(2)),
          ticketsSold,
          totalCapacity,
          capacityPercent: totalCapacity > 0 ? Number(((ticketsSold / totalCapacity) * 100).toFixed(1)) : 0,
          activeEvents,
          growthPercent,
          revenueGrowthPercent: 8.2,
        },
        trends: trendAgg.map((t) => ({
          date: t._id,
          registrations: t.registrations,
          paid: t.paidCount,
          revenue: t.revenue,
        })),
        recentRegistrations: recentRegs,
      },
    });
  } catch (error) {
    next(error);
  }
};

// ============================================================================
// EVENTS CRUD & EDITOR PAYLOAD
// ============================================================================
exports.listEvents = async (req, res, next) => {
  try {
    const events = await Event.find().sort({ isLive: -1, createdAt: -1 }).lean();
    const enriched = await Promise.all(
      events.map(async (ev) => {
        const [regCount, tickets] = await Promise.all([
          Registration.countDocuments({ eventId: ev._id, status: 'paid' }),
          TicketType.find({ eventId: ev._id }).select('soldCount seatLimit').lean(),
        ]);
        const sold = tickets.reduce((a, t) => a + t.soldCount, 0);
        const capacity = tickets.reduce((a, t) => a + t.seatLimit, 0) || ev.totalCapacity;
        return { ...ev, paidRegistrations: regCount, soldCount: sold, seatCapacity: capacity };
      })
    );
    res.json({ success: true, data: enriched });
  } catch (error) {
    next(error);
  }
};

exports.getEventEditorData = async (req, res, next) => {
  try {
    const { id } = req.params;
    const event = await Event.findById(id).lean();
    if (!event) {
      return res.status(404).json({ success: false, message: 'Event not found.' });
    }

    const [sections, speakers, schedule, tickets, formFields, theme] = await Promise.all([
      Section.find({ eventId: id }).sort({ order: 1 }).lean(),
      Speaker.find({ eventId: id }).sort({ order: 1 }).lean(),
      ScheduleItem.find({ eventId: id }).populate('speakerIds', 'name role avatar').sort({ order: 1 }).lean(),
      TicketType.find({ eventId: id }).sort({ order: 1 }),
      FormField.find({ eventId: id }).sort({ order: 1 }).lean(),
      ThemeSettings.findOne({ singletonKey: 'global' }).select('-smtp.pass').lean(),
    ]);

    res.json({
      success: true,
      data: {
        event,
        sections,
        speakers,
        schedule,
        tickets: tickets.map((t) => t.toJSON()),
        formFields,
        theme,
      },
    });
  } catch (error) {
    next(error);
  }
};

exports.createEvent = async (req, res, next) => {
  try {
    const { title, slug, subtitle, dateDisplay, startDate, endDate, venueName, venueCity } = req.body;
    const baseSlug =
      slug ||
      String(title || 'new-event')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '') +
        '-' +
        Date.now().toString().slice(-4);

    const start = startDate ? new Date(startDate) : new Date(Date.now() + 30 * 86400000);
    const end = endDate ? new Date(endDate) : new Date(start.getTime() + 2 * 86400000);

    const event = await Event.create({
      title: title || 'Untitled Event',
      slug: baseSlug,
      brandLabel: req.body.brandLabel || 'VIBE 2026',
      subtitle: subtitle || 'The ultimate gathering for creatives, builders, and visionaries.',
      dateDisplay: dateDisplay || 'Dec 18-20, 2026',
      startDate: start,
      endDate: end,
      venueName: venueName || 'Jio World Convention Centre',
      venueCity: venueCity || 'Mumbai, India',
      status: 'draft',
    });

    await Section.insertMany(DEFAULT_SECTIONS.map((s) => ({ ...s, eventId: event._id })));
    await FormField.insertMany(DEFAULT_FORM_FIELDS.map((f) => ({ ...f, eventId: event._id })));
    await TicketType.create({
      eventId: event._id,
      name: 'General Pass',
      price: 3999,
      gstPercent: 18,
      seatLimit: 500,
      isPopular: true,
      features: ['Full event access', 'Keynotes & Workshops', 'Networking lounge'],
      order: 0,
    });

    res.status(201).json({ success: true, data: event });
  } catch (error) {
    next(error);
  }
};

exports.updateEvent = async (req, res, next) => {
  try {
    const { id } = req.params;
    const event = await Event.findByIdAndUpdate(id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!event) return res.status(404).json({ success: false, message: 'Event not found.' });
    res.json({ success: true, data: event });
  } catch (error) {
    next(error);
  }
};

exports.duplicateEvent = async (req, res, next) => {
  try {
    const source = await Event.findById(req.params.id).lean();
    if (!source) return res.status(404).json({ success: false, message: 'Event not found.' });

    const { _id, createdAt, updatedAt, ...rest } = source;
    const newEvent = await Event.create({
      ...rest,
      title: `${source.title} (Copy)`,
      slug: `${source.slug}-copy-${Date.now().toString().slice(-4)}`,
      status: 'draft',
      isLive: false,
    });

    const [sections, speakers, tickets, fields] = await Promise.all([
      Section.find({ eventId: source._id }).lean(),
      Speaker.find({ eventId: source._id }).lean(),
      TicketType.find({ eventId: source._id }).lean(),
      FormField.find({ eventId: source._id }).lean(),
    ]);

    if (sections.length) {
      await Section.insertMany(
        sections.map(({ _id: sid, createdAt: c, updatedAt: u, ...s }) => ({ ...s, eventId: newEvent._id }))
      );
    }
    if (speakers.length) {
      await Speaker.insertMany(
        speakers.map(({ _id: sid, createdAt: c, updatedAt: u, ...s }) => ({ ...s, eventId: newEvent._id }))
      );
    }
    if (tickets.length) {
      await TicketType.insertMany(
        tickets.map(({ _id: tid, createdAt: c, updatedAt: u, ...t }) => ({
          ...t,
          soldCount: 0,
          eventId: newEvent._id,
        }))
      );
    }
    if (fields.length) {
      await FormField.insertMany(
        fields.map(({ _id: fid, createdAt: c, updatedAt: u, ...f }) => ({ ...f, eventId: newEvent._id }))
      );
    }

    res.status(201).json({ success: true, data: newEvent });
  } catch (error) {
    next(error);
  }
};

exports.setLiveEvent = async (req, res, next) => {
  try {
    const { id } = req.params;
    const event = await Event.findById(id);
    if (!event) return res.status(404).json({ success: false, message: 'Event not found.' });

    await Event.updateMany({ _id: { $ne: id } }, { $set: { isLive: false } });
    event.isLive = true;
    event.status = 'published';
    await event.save();

    res.json({ success: true, message: `"${event.title}" is now the live public event.`, data: event });
  } catch (error) {
    next(error);
  }
};

exports.deleteEvent = async (req, res, next) => {
  try {
    const { id } = req.params;
    const event = await Event.findByIdAndDelete(id);
    if (!event) return res.status(404).json({ success: false, message: 'Event not found.' });

    await Promise.all([
      Section.deleteMany({ eventId: id }),
      Speaker.deleteMany({ eventId: id }),
      ScheduleItem.deleteMany({ eventId: id }),
      TicketType.deleteMany({ eventId: id }),
      Coupon.deleteMany({ eventId: id }),
      FormField.deleteMany({ eventId: id }),
    ]);

    res.json({ success: true, message: 'Event deleted successfully.' });
  } catch (error) {
    next(error);
  }
};

// ============================================================================
// SECTIONS (Update, Reorder, Toggle Visibility)
// ============================================================================
exports.bulkSaveSections = async (req, res, next) => {
  try {
    const { eventId } = req.params;
    const { sections } = req.body;
    if (!Array.isArray(sections)) {
      return res.status(400).json({ success: false, message: 'sections array is required.' });
    }

    const updated = await Promise.all(
      sections.map((sec, idx) =>
        Section.findOneAndUpdate(
          { eventId, type: sec.type },
          {
            $set: {
              label: sec.label,
              order: typeof sec.order === 'number' ? sec.order : idx,
              visible: Boolean(sec.visible),
              content: sec.content || {},
            },
          },
          { new: true, upsert: true }
        )
      )
    );

    res.json({ success: true, data: updated.sort((a, b) => a.order - b.order) });
  } catch (error) {
    next(error);
  }
};

// ============================================================================
// SPEAKERS CRUD
// ============================================================================
exports.saveSpeaker = async (req, res, next) => {
  try {
    const { eventId } = req.params;
    const { _id, ...payload } = req.body;
    let speaker;
    if (_id) {
      speaker = await Speaker.findOneAndUpdate({ _id, eventId }, payload, { new: true });
    } else {
      const count = await Speaker.countDocuments({ eventId });
      speaker = await Speaker.create({ ...payload, eventId, order: payload.order ?? count });
    }
    res.json({ success: true, data: speaker });
  } catch (error) {
    next(error);
  }
};

exports.deleteSpeaker = async (req, res, next) => {
  try {
    await Speaker.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Speaker removed.' });
  } catch (error) {
    next(error);
  }
};

// ============================================================================
// SCHEDULE CRUD
// ============================================================================
exports.saveScheduleItem = async (req, res, next) => {
  try {
    const { eventId } = req.params;
    const { _id, ...payload } = req.body;
    let item;
    if (_id) {
      item = await ScheduleItem.findOneAndUpdate({ _id, eventId }, payload, { new: true }).populate(
        'speakerIds',
        'name role avatar'
      );
    } else {
      const count = await ScheduleItem.countDocuments({ eventId });
      const created = await ScheduleItem.create({ ...payload, eventId, order: payload.order ?? count });
      item = await ScheduleItem.findById(created._id).populate('speakerIds', 'name role avatar');
    }
    res.json({ success: true, data: item });
  } catch (error) {
    next(error);
  }
};

exports.deleteScheduleItem = async (req, res, next) => {
  try {
    await ScheduleItem.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Schedule item removed.' });
  } catch (error) {
    next(error);
  }
};

// ============================================================================
// TICKETS CRUD
// ============================================================================
exports.listTickets = async (req, res, next) => {
  try {
    const filter = req.query.eventId ? { eventId: req.query.eventId } : {};
    const tickets = await TicketType.find(filter)
      .populate('eventId', 'title brandLabel')
      .sort({ order: 1, createdAt: -1 });
    res.json({ success: true, data: tickets.map((t) => t.toJSON()) });
  } catch (error) {
    next(error);
  }
};

exports.createTicket = async (req, res, next) => {
  try {
    const ticket = await TicketType.create(req.body);
    res.status(201).json({ success: true, data: ticket.toJSON() });
  } catch (error) {
    next(error);
  }
};

exports.updateTicket = async (req, res, next) => {
  try {
    const ticket = await TicketType.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!ticket) return res.status(404).json({ success: false, message: 'Ticket tier not found.' });
    res.json({ success: true, data: ticket.toJSON() });
  } catch (error) {
    next(error);
  }
};

exports.deleteTicket = async (req, res, next) => {
  try {
    await TicketType.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Ticket tier deleted.' });
  } catch (error) {
    next(error);
  }
};

// ============================================================================
// COUPONS CRUD
// ============================================================================
exports.listCoupons = async (req, res, next) => {
  try {
    const filter = req.query.eventId ? { eventId: req.query.eventId } : {};
    const coupons = await Coupon.find(filter)
      .populate('eventId', 'title')
      .populate('applicableTicketIds', 'name')
      .sort({ createdAt: -1 })
      .lean();
    res.json({ success: true, data: coupons });
  } catch (error) {
    next(error);
  }
};

exports.createCoupon = async (req, res, next) => {
  try {
    const coupon = await Coupon.create({
      ...req.body,
      code: String(req.body.code).trim().toUpperCase(),
    });
    res.status(201).json({ success: true, data: coupon });
  } catch (error) {
    next(error);
  }
};

exports.updateCoupon = async (req, res, next) => {
  try {
    const payload = { ...req.body };
    if (payload.code) payload.code = String(payload.code).trim().toUpperCase();
    const coupon = await Coupon.findByIdAndUpdate(req.params.id, payload, {
      new: true,
      runValidators: true,
    });
    if (!coupon) return res.status(404).json({ success: false, message: 'Coupon not found.' });
    res.json({ success: true, data: coupon });
  } catch (error) {
    next(error);
  }
};

exports.deleteCoupon = async (req, res, next) => {
  try {
    await Coupon.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Coupon deleted.' });
  } catch (error) {
    next(error);
  }
};

// ============================================================================
// FORM FIELDS BUILDER
// ============================================================================
exports.listFormFields = async (req, res, next) => {
  try {
    const fields = await FormField.find({ eventId: req.params.eventId }).sort({ order: 1 }).lean();
    res.json({ success: true, data: fields });
  } catch (error) {
    next(error);
  }
};

exports.saveFormFields = async (req, res, next) => {
  try {
    const { eventId } = req.params;
    const { fields } = req.body;
    if (!Array.isArray(fields)) {
      return res.status(400).json({ success: false, message: 'fields array is required.' });
    }

    await FormField.deleteMany({ eventId });
    const created = fields.length
      ? await FormField.insertMany(
          fields.map((f, idx) => ({
            eventId,
            name: f.name || `field_${idx + 1}`,
            label: f.label,
            type: f.type,
            placeholder: f.placeholder || '',
            required: Boolean(f.required),
            options: Array.isArray(f.options) ? f.options : [],
            validationRegex: f.validationRegex || '',
            helperText: f.helperText || '',
            width: f.width || 'half',
            order: idx,
          }))
        )
      : [];

    res.json({ success: true, data: created });
  } catch (error) {
    next(error);
  }
};

// ============================================================================
// REGISTRATIONS MANAGEMENT, RESEND EMAIL, CSV EXPORT & CHECK-IN
// ============================================================================
exports.listRegistrations = async (req, res, next) => {
  try {
    const {
      eventId,
      status,
      checkedIn,
      search,
      page = 1,
      limit = 15,
    } = req.query;

    const filter = {};
    if (eventId) filter.eventId = eventId;
    if (status && status !== 'all') filter.status = status;
    if (checkedIn === 'true') filter.checkedIn = true;
    if (checkedIn === 'false') filter.checkedIn = false;

    if (search && search.trim()) {
      const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [
        { ticketCode: regex },
        { 'attendee.fullName': regex },
        { 'attendee.email': regex },
        { 'attendee.phone': regex },
        { ticketName: regex },
      ];
    }

    const pageNum = Math.max(1, Number(page));
    const pageSize = Math.min(100, Math.max(1, Number(limit)));

    const [items, total] = await Promise.all([
      Registration.find(filter)
        .populate('eventId', 'title brandLabel')
        .sort({ createdAt: -1 })
        .skip((pageNum - 1) * pageSize)
        .limit(pageSize)
        .lean(),
      Registration.countDocuments(filter),
    ]);

    res.json({
      success: true,
      data: items,
      pagination: {
        page: pageNum,
        limit: pageSize,
        total,
        totalPages: Math.ceil(total / pageSize),
      },
    });
  } catch (error) {
    next(error);
  }
};

exports.resendTicketEmail = async (req, res, next) => {
  try {
    const registration = await Registration.findById(req.params.id);
    if (!registration) {
      return res.status(404).json({ success: false, message: 'Registration not found.' });
    }
    const event = await Event.findById(registration.eventId).lean();
    const result = await sendTicketConfirmationEmail({ registration, event });
    if (result.sent) {
      registration.emailSent = true;
      await registration.save();
    }
    res.json({
      success: true,
      sent: result.sent,
      message: result.sent
        ? `Ticket email resent to ${registration.attendee.email}.`
        : `SMTP not configured (${result.reason}). Configure SMTP in Admin Settings.`,
    });
  } catch (error) {
    next(error);
  }
};

exports.exportRegistrationsCsv = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.eventId) filter.eventId = req.query.eventId;
    if (req.query.status && req.query.status !== 'all') filter.status = req.query.status;

    const regs = await Registration.find(filter)
      .populate('eventId', 'title')
      .sort({ createdAt: -1 })
      .lean();

    const escapeCsv = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;
    const headers = [
      'Ticket Code',
      'Event',
      'Attendee Name',
      'Email',
      'Phone',
      'Ticket Tier',
      'Quantity',
      'Subtotal (INR)',
      'GST (INR)',
      'Discount (INR)',
      'Total Paid (INR)',
      'Status',
      'Checked In',
      'Created At',
    ];

    const rows = regs.map((r) => [
      r.ticketCode,
      r.eventId?.title || '',
      r.attendee?.fullName || '',
      r.attendee?.email || '',
      r.attendee?.phone || '',
      r.ticketName,
      r.quantity,
      r.pricing?.subtotal ?? 0,
      r.pricing?.gstAmount ?? 0,
      r.pricing?.discountAmount ?? 0,
      r.pricing?.totalAmount ?? 0,
      r.status,
      r.checkedIn ? 'Yes' : 'No',
      new Date(r.createdAt).toISOString(),
    ]);

    const csv = [headers, ...rows].map((row) => row.map(escapeCsv).join(',')).join('\n');

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="registrations-export.csv"');
    res.send(csv);
  } catch (error) {
    next(error);
  }
};

exports.checkInAttendee = async (req, res, next) => {
  try {
    let { ticketCode } = req.body;
    if (!ticketCode) {
      return res.status(400).json({ success: false, message: 'Ticket code or QR payload is required.' });
    }

    // Accept either raw ticket code string OR JSON QR payload
    try {
      const parsed = JSON.parse(ticketCode);
      if (parsed.code) ticketCode = parsed.code;
    } catch (_) {
      // Plain ticket code string
    }

    const registration = await Registration.findOne({
      ticketCode: String(ticketCode).trim().toUpperCase(),
    }).populate('eventId', 'title dateDisplay venueName');

    if (!registration) {
      return res.status(404).json({
        success: false,
        message: `Ticket "${ticketCode}" was not found.`,
      });
    }

    if (registration.status !== 'paid') {
      return res.status(400).json({
        success: false,
        message: `Cannot check in: ticket status is "${registration.status}".`,
        registration,
      });
    }

    if (registration.checkedIn) {
      return res.status(409).json({
        success: false,
        alreadyCheckedIn: true,
        message: `${registration.attendee.fullName} was already checked in at ${new Date(
          registration.checkedInAt
        ).toLocaleTimeString()}.`,
        registration,
      });
    }

    registration.checkedIn = true;
    registration.checkedInAt = new Date();
    registration.checkedInBy = req.admin._id;
    await registration.save();

    res.json({
      success: true,
      message: `Checked in ${registration.attendee.fullName} (${registration.ticketName} × ${registration.quantity})!`,
      registration,
    });
  } catch (error) {
    next(error);
  }
};

// ============================================================================
// THEME & SITE SETTINGS
// ============================================================================
exports.getSettings = async (req, res, next) => {
  try {
    let settings = await ThemeSettings.findOne({ singletonKey: 'global' }).lean();
    if (!settings) {
      settings = await ThemeSettings.create({ singletonKey: 'global' });
    }
    res.json({ success: true, data: settings });
  } catch (error) {
    next(error);
  }
};

exports.updateSettings = async (req, res, next) => {
  try {
    const settings = await ThemeSettings.findOneAndUpdate(
      { singletonKey: 'global' },
      { $set: req.body },
      { new: true, upsert: true, runValidators: true }
    );
    res.json({ success: true, message: 'Settings saved successfully.', data: settings });
  } catch (error) {
    next(error);
  }
};

const upload = require('../middleware/upload');

// ============================================================================
// IMAGE UPLOAD
// ============================================================================
exports.uploadMedia = async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ success: false, message: 'No image file uploaded.' });
  }
  res.json({
    success: true,
    url: upload.getUploadedFileUrl(req.file),
    filename: req.file.originalname,
  });
};

