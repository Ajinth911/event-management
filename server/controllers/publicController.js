const Event = require('../models/Event');
const Section = require('../models/Section');
const Speaker = require('../models/Speaker');
const ScheduleItem = require('../models/ScheduleItem');
const TicketType = require('../models/TicketType');
const Coupon = require('../models/Coupon');
const FormField = require('../models/FormField');
const Registration = require('../models/Registration');
const ThemeSettings = require('../models/ThemeSettings');
const { calculateOrderPricing, validateCouponEligibility } = require('../utils/pricing');

/**
 * Fetch the live published event (or a specific event by slug) along with all
 * sections, speakers, schedule items, tickets, form fields, and theme settings.
 */
exports.getLiveEvent = async (req, res, next) => {
  try {
    const { slug } = req.params;
    let event;

    if (slug) {
      event = await Event.findOne({ slug: slug.toLowerCase(), status: 'published' }).lean();
    } else {
      event = await Event.findOne({ isLive: true, status: 'published' }).lean();
      if (!event) {
        event = await Event.findOne({ status: 'published' }).sort({ createdAt: -1 }).lean();
      }
    }

    const theme = await ThemeSettings.findOne({ singletonKey: 'global' })
      .select('-smtp.pass')
      .lean();

    if (!event) {
      return res.status(404).json({
        success: false,
        message: 'No live event is currently published.',
        theme: theme || null,
      });
    }

    const [sections, speakers, schedule, tickets, formFields] = await Promise.all([
      Section.find({ eventId: event._id }).sort({ order: 1 }).lean(),
      Speaker.find({ eventId: event._id }).sort({ order: 1 }).lean(),
      ScheduleItem.find({ eventId: event._id })
        .populate('speakerIds', 'name role company avatar')
        .sort({ order: 1 })
        .lean(),
      TicketType.find({ eventId: event._id, isActive: true }).sort({ order: 1 }),
      FormField.find({ eventId: event._id }).sort({ order: 1 }).lean(),
    ]);

    const ticketsWithVirtuals = tickets.map((t) => t.toJSON());

    res.json({
      success: true,
      data: {
        event,
        sections,
        speakers,
        schedule,
        tickets: ticketsWithVirtuals,
        formFields,
        theme: theme || null,
      },
    });
  } catch (error) {
    next(error);
  }
};

exports.getPublicTheme = async (req, res, next) => {
  try {
    const theme = await ThemeSettings.findOne({ singletonKey: 'global' })
      .select('-smtp')
      .lean();
    res.json({ success: true, data: theme || null });
  } catch (error) {
    next(error);
  }
};

/**
 * Validate a coupon code and return authoritative server-calculated order summary.
 */
exports.validateCoupon = async (req, res, next) => {
  try {
    const { eventId, ticketTypeId, quantity, code } = req.body;

    const ticket = await TicketType.findOne({ _id: ticketTypeId, eventId, isActive: true });
    if (!ticket) {
      return res.status(404).json({ success: false, message: 'Selected ticket tier not found.' });
    }

    const basePricing = calculateOrderPricing({ ticket, quantity });
    const coupon = await Coupon.findOne({
      eventId,
      code: String(code).trim().toUpperCase(),
    });

    const check = validateCouponEligibility({
      coupon,
      ticket,
      subtotal: basePricing.subtotal,
    });

    if (!check.valid) {
      return res.status(400).json({ success: false, message: check.message });
    }

    const pricing = calculateOrderPricing({ ticket, quantity, coupon });

    res.json({
      success: true,
      message: `Coupon ${coupon.code} applied!`,
      coupon: {
        code: coupon.code,
        discountType: coupon.discountType,
        discountValue: coupon.discountValue,
      },
      pricing,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Public ticket lookup for Success Page (by unique ticketCode).
 */
exports.getRegistrationByTicketCode = async (req, res, next) => {
  try {
    const { ticketCode } = req.params;
    const registration = await Registration.findOne({
      ticketCode: String(ticketCode).toUpperCase().trim(),
    })
      .populate(
        'eventId',
        'title brandLabel subtitle dateDisplay startDate endDate timeDisplay venueName venueAddress venueCity bannerImage'
      )
      .lean();

    if (!registration) {
      return res.status(404).json({ success: false, message: 'Ticket not found.' });
    }

    res.json({ success: true, data: registration });
  } catch (error) {
    next(error);
  }
};

const upload = require('../middleware/upload');

/**
 * Public upload endpoint for attendee registration file-upload custom fields.
 */
exports.uploadAttendeeFile = async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ success: false, message: 'No file uploaded.' });
  }
  res.json({
    success: true,
    url: upload.getUploadedFileUrl(req.file),
    filename: req.file.originalname,
  });
};

