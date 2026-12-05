require('dotenv').config();
const mongoose = require('mongoose');
const Event = require('./models/Event');
const Section = require('./models/Section');
const Speaker = require('./models/Speaker');
const ScheduleItem = require('./models/ScheduleItem');
const TicketType = require('./models/TicketType');
const Coupon = require('./models/Coupon');
const FormField = require('./models/FormField');
const Registration = require('./models/Registration');
const Payment = require('./models/Payment');
const AdminUser = require('./models/AdminUser');
const ThemeSettings = require('./models/ThemeSettings');
const { generateTicketQR } = require('./utils/qr');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/eventvibe_hub';

async function seedDatabase({ connect = true, disconnect = true } = {}) {
  try {
    if (connect) {
      await mongoose.connect(MONGODB_URI);
      console.log('[Seed] Connected to MongoDB...');
    }

    // Clean existing collections for a fresh, repeatable seed
    await Promise.all([
      Event.deleteMany({}),
      Section.deleteMany({}),
      Speaker.deleteMany({}),
      ScheduleItem.deleteMany({}),
      TicketType.deleteMany({}),
      Coupon.deleteMany({}),
      FormField.deleteMany({}),
      Registration.deleteMany({}),
      Payment.deleteMany({}),
      AdminUser.deleteMany({}),
      ThemeSettings.deleteMany({}),
    ]);

    // 1. Admin User (Arjun M. matching design screenshot)
    const adminEmail = process.env.ADMIN_EMAIL || 'admin@vibe2026.in';
    const adminPassword = process.env.ADMIN_PASSWORD || 'Admin@123456';
    const adminName = process.env.ADMIN_NAME || 'Arjun M.';

    await AdminUser.create({
      name: adminName,
      email: adminEmail,
      password: adminPassword,
      role: 'superadmin',
      avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=200&q=80',
    });

    // 2. Global Theme & Site Settings
    await ThemeSettings.create({
      singletonKey: 'global',
      primaryColor: '#7C3AED',
      secondaryColor: '#3B82F6',
      fontFamily: "'Plus Jakarta Sans', 'Inter', sans-serif",
      buttonRadius: '12px',
      defaultMode: 'light',
      siteName: 'EventVibe Hub',
      brandTagline: 'The ultimate gathering for creatives, builders, and visionaries.',
      contactEmail: 'contact@vibe2026.in',
      contactPhone: '+91 98200 12345',
      socialLinks: {
        instagram: 'https://instagram.com',
        twitter: 'https://twitter.com',
        linkedin: 'https://linkedin.com',
      },
      seo: {
        title: 'VIBE 2026 — The Future of Digital Design',
        description:
          'The ultimate gathering for creatives, builders, and visionaries. Dec 18–20, 2026 in Mumbai, India.',
        ogImage: '/images/hero-wave.png',
      },
    });

    // 3. Primary Live Event: "The Future of Digital Design 2026"
    const futureStart = new Date();
    futureStart.setDate(futureStart.getDate() + 18);
    futureStart.setHours(9, 0, 0, 0);
    const futureEnd = new Date(futureStart);
    futureEnd.setDate(futureEnd.getDate() + 2);
    futureEnd.setHours(18, 0, 0, 0);

    const liveEvent = await Event.create({
      title: 'The Future of Digital Design 2026',
      slug: 'future-of-digital-design-2026',
      brandLabel: 'VIBE 2026',
      subtitle: 'The ultimate gathering for creatives, builders, and visionaries.',
      description:
        'Explore the next decade of spatial interfaces, AI-native creative workflows, design systems at scale, and craft-driven digital products with 40+ global leaders in Mumbai.',
      dateDisplay: 'Dec 18-20, 2026',
      startDate: futureStart,
      endDate: futureEnd,
      timeDisplay: '09:00 AM – 06:30 PM IST',
      venueName: 'Jio World Convention Centre',
      venueAddress: 'G Block, Bandra Kurla Complex, Mumbai, Maharashtra 400098',
      venueCity: 'Mumbai, India',
      bannerImage: '/images/hero-wave.png',
      status: 'published',
      isLive: true,
      totalCapacity: 5000,
    });

    // Secondary Event so Dashboard shows multiple active events
    const workshopEvent = await Event.create({
      title: 'AI & Design Systems Workshop',
      slug: 'ai-design-systems-workshop',
      brandLabel: 'VIBE LABS',
      subtitle: 'Hands-on intensive on generative UI workflows and token architectures.',
      dateDisplay: 'Jan 14-15, 2027',
      startDate: new Date(futureStart.getTime() + 28 * 86400000),
      endDate: new Date(futureStart.getTime() + 29 * 86400000),
      venueName: 'WeWork BKC Enam Sambhav',
      venueCity: 'Mumbai, India',
      bannerImage: '/images/hero-wave.png',
      status: 'published',
      isLive: false,
      totalCapacity: 300,
    });

    // 4. Sections for the Live Event (exact order from UI design image)
    await Section.insertMany([
      {
        eventId: liveEvent._id,
        type: 'hero',
        label: 'Hero Banner',
        order: 0,
        visible: true,
        content: {
          ctaText: 'Secure Your Spot',
          mobileCtaText: 'Register Now',
          countdownLabel: 'Live Countdown Timer',
          showCountdown: true,
          urgencyNote: 'Securing spot in 5 mins',
        },
      },
      {
        eventId: liveEvent._id,
        type: 'about',
        label: 'About the Event',
        order: 1,
        visible: true,
        content: {
          overline: 'About the Event',
          heading: 'Unleash Your Creative Potential',
          description:
            'Over three immersive days in Mumbai, VIBE 2026 brings together product designers, design engineers, founders, and creative directors shaping tomorrow’s digital craft. Experience live studio critiques, hands-on workshops, interactive installations, and meaningful connections.',
          images: [
            'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=800&q=80',
            'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?auto=format&fit=crop&w=800&q=80',
            'https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&w=800&q=80',
            'https://images.unsplash.com/photo-1475721027785-f74eccf877e2?auto=format&fit=crop&w=800&q=80',
          ],
        },
      },
      {
        eventId: liveEvent._id,
        type: 'speakers',
        label: 'Featured Speakers',
        order: 2,
        visible: true,
        content: { overline: 'Speakers', heading: 'Featured Speakers' },
      },
      {
        eventId: liveEvent._id,
        type: 'schedule',
        label: 'Schedule / Timeline',
        order: 3,
        visible: true,
        content: { overline: 'Schedule', heading: 'Event Timeline' },
      },
      {
        eventId: liveEvent._id,
        type: 'tickets',
        label: 'Tickets & Pricing',
        order: 4,
        visible: true,
        content: { overline: 'Pricing Cards', heading: 'Choose Your Pass' },
      },
      {
        eventId: liveEvent._id,
        type: 'gallery',
        label: 'Gallery Grid',
        order: 5,
        visible: true,
        content: {
          overline: 'Event Highlights',
          heading: 'Gallery Grid',
          images: [
            {
              url: 'https://images.unsplash.com/photo-1515187029135-18ee286d815b?auto=format&fit=crop&w=900&q=80',
              caption: 'Main Stage Keynote Arena',
            },
            {
              url: 'https://images.unsplash.com/photo-1523580494863-6f3031224c94?auto=format&fit=crop&w=900&q=80',
              caption: 'Live Audience Q&A Session',
            },
            {
              url: 'https://images.unsplash.com/photo-1556761175-5973dc0f32e7?auto=format&fit=crop&w=900&q=80',
              caption: 'Hands-on Prototyping Workshop',
            },
            {
              url: 'https://images.unsplash.com/photo-1528605248644-14dd04022da1?auto=format&fit=crop&w=900&q=80',
              caption: 'Designers & Engineers Mixer',
            },
            {
              url: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=900&q=80',
              caption: 'Studio Leaders Panel',
            },
            {
              url: 'https://images.unsplash.com/photo-1531058020387-3be344556be6?auto=format&fit=crop&w=900&q=80',
              caption: 'Evening Showcase & Awards',
            },
          ],
        },
      },
      {
        eventId: liveEvent._id,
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
            { name: 'Linear', tier: 'Community' },
          ],
        },
      },
      {
        eventId: liveEvent._id,
        type: 'faq',
        label: 'FAQs',
        order: 7,
        visible: true,
        content: {
          overline: 'FAQ Accordion',
          heading: 'Frequently Asked Questions',
          items: [
            {
              question: 'What is the refund policy if my plans change?',
              answer:
                'Full refunds are available up to 14 days before the event starts. Refunds are initiated directly through Razorpay and reflect in your account within 5–7 business days. Ticket transfers to a teammate are free anytime.',
            },
            {
              question: 'Where is the venue located and what amenities are available?',
              answer:
                'VIBE 2026 takes place at Jio World Convention Centre, BKC, Mumbai. The venue features high-speed Wi-Fi, curated meals, valet parking, quiet workspaces, and full wheelchair accessibility.',
            },
            {
              question: 'How does ticketing, GST invoicing, and check-in work?',
              answer:
                'Upon completing Razorpay checkout, you immediately receive a downloadable PDF e-ticket with a unique QR code and GST breakdown via email. Simply scan your QR code at the venue desk for instant badge printing.',
            },
            {
              question: 'Can I book multiple passes for my design team?',
              answer:
                'Yes! Use the pass quantity selector during checkout to book up to 10 passes in a single order, and apply coupon code VIBE500 for ₹500 off or TEAM15 for 15% off team orders.',
            },
          ],
        },
      },
      {
        eventId: liveEvent._id,
        type: 'venue',
        label: 'Venue & Map',
        order: 8,
        visible: true,
        content: {
          overline: 'Venue',
          heading: 'Venue & Directions',
          highlights: [
            '15 mins from Mumbai International Airport (BOM)',
            'Valet & Underground Parking Available',
            'Dedicated High-Speed Event Wi-Fi & Power Lounges',
          ],
        },
      },
    ]);

    // 5. Speakers (8 speakers matching the 4x2 grid in the UI mockup)
    const speakers = await Speaker.insertMany([
      {
        eventId: liveEvent._id,
        name: 'Aria Chen',
        role: 'Design Director at Nova',
        company: 'Nova Labs',
        avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=320&q=80',
        order: 0,
      },
      {
        eventId: liveEvent._id,
        name: 'Kabir Mehta',
        role: 'Creative Lead',
        company: 'Craft Studio',
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=320&q=80',
        order: 1,
      },
      {
        eventId: liveEvent._id,
        name: 'Tarik Khan',
        role: 'Design Director',
        company: 'Prism AI',
        avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=320&q=80',
        order: 2,
      },
      {
        eventId: liveEvent._id,
        name: 'Ananya Rao',
        role: 'VP of Product Design',
        company: 'Fluxpay',
        avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=320&q=80',
        order: 3,
      },
      {
        eventId: liveEvent._id,
        name: 'Riya Bansal',
        role: 'Principal Design Systems',
        company: 'Kinetix',
        avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=320&q=80',
        order: 4,
      },
      {
        eventId: liveEvent._id,
        name: 'Devansh Kapoor',
        role: 'Creative Technologist',
        company: 'Hyperloom',
        avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=320&q=80',
        order: 5,
      },
      {
        eventId: liveEvent._id,
        name: 'Meera Nair',
        role: 'Head of Brand Experience',
        company: 'Aurora',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=320&q=80',
        order: 6,
      },
      {
        eventId: liveEvent._id,
        name: 'Rohan Deshmukh',
        role: 'Staff Design Engineer',
        company: 'Vector Cloud',
        avatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=320&q=80',
        order: 7,
      },
    ]);

    // 6. Schedule Timeline
    await ScheduleItem.insertMany([
      {
        eventId: liveEvent._id,
        day: 'Day 1',
        time: '10:00 AM',
        endTime: '11:30 AM',
        title: 'Keynote: Design Futures',
        description:
          'Exploring adaptive interfaces, spatial computing, and human-first craft in the era of generative tools.',
        track: 'Main Stage',
        speakerIds: [speakers[0]._id, speakers[1]._id, speakers[2]._id],
        order: 0,
      },
      {
        eventId: liveEvent._id,
        day: 'Day 1',
        time: '12:30 PM',
        endTime: '02:00 PM',
        title: 'Interactive Workshop: Token-Driven Systems',
        description:
          'Hands-on session architecting multi-brand CSS token systems and fluid micro-interactions live in code.',
        track: 'Workshop Hall A',
        speakerIds: [speakers[4]._id, speakers[7]._id],
        order: 1,
      },
      {
        eventId: liveEvent._id,
        day: 'Day 1',
        time: '03:30 PM',
        endTime: '05:00 PM',
        title: 'Panel: Bridging Design & Engineering',
        description:
          'How high-velocity product teams eliminate handoff friction and ship pixel-perfect software faster.',
        track: 'Main Stage',
        speakerIds: [speakers[3]._id, speakers[5]._id, speakers[6]._id],
        order: 2,
      },
      {
        eventId: liveEvent._id,
        day: 'Day 2',
        time: '10:00 AM',
        endTime: '11:30 AM',
        title: 'Creative Coding & Motion Choreography',
        description:
          'Deep dive into physics-based transitions, scroll storytelling, and accessible motion design.',
        track: 'Design Lab',
        speakerIds: [speakers[5]._id, speakers[1]._id],
        order: 3,
      },
      {
        eventId: liveEvent._id,
        day: 'Day 2',
        time: '02:00 PM',
        endTime: '04:00 PM',
        title: 'Portfolio Critiques & Founder Mixer',
        description:
          '1-on-1 feedback sessions with design directors followed by our signature evening networking showcase.',
        track: 'Grand Atrium',
        speakerIds: [speakers[0]._id, speakers[3]._id, speakers[6]._id],
        order: 4,
      },
    ]);

    // 7. Tickets (Exact tiers from image: Early Bird ₹1,999 Sold Out, General Pass ₹3,999 Most Popular, VIP Access ₹7,999)
    const [earlyBirdTicket, generalTicket, vipTicket] = await TicketType.insertMany([
      {
        eventId: liveEvent._id,
        name: 'Early Bird',
        description: 'Limited launch release with full main-stage access.',
        price: 1999,
        gstPercent: 18,
        seatLimit: 500,
        soldCount: 500, // Sold Out badge just like the design mockup
        features: ['Full event access', 'Keynotes & Panels', 'Networking lounge'],
        isPopular: false,
        order: 0,
      },
      {
        eventId: liveEvent._id,
        name: 'General Pass',
        description: 'Our most popular all-access conference & workshop pass.',
        price: 3999,
        gstPercent: 18,
        seatLimit: 3500,
        soldCount: 2412,
        features: ['Full event access', 'Keynotes & Workshops', 'Interactive Workshop Kits'],
        isPopular: true,
        order: 1,
      },
      {
        eventId: liveEvent._id,
        name: 'VIP Access',
        description: 'Front-row seating, speaker dinner, and backstage lounge.',
        price: 7999,
        gstPercent: 18,
        seatLimit: 1000,
        soldCount: 570,
        features: ['All General Pass perks', 'Hands-on VIP Workshops', 'Speaker Dinner & Lounge'],
        isPopular: false,
        order: 2,
      },
    ]);

    // 8. Coupons
    await Coupon.insertMany([
      {
        eventId: liveEvent._id,
        code: 'VIBE500',
        discountType: 'flat',
        discountValue: 500,
        minOrderAmount: 2000,
        expiryDate: new Date(Date.now() + 90 * 86400000),
        usageLimit: 500,
        usedCount: 64,
        isActive: true,
      },
      {
        eventId: liveEvent._id,
        code: 'WELCOME10',
        discountType: 'percent',
        discountValue: 10,
        maxDiscountAmount: 1500,
        expiryDate: new Date(Date.now() + 90 * 86400000),
        usageLimit: 1000,
        usedCount: 118,
        isActive: true,
      },
      {
        eventId: liveEvent._id,
        code: 'FREEVIP',
        discountType: 'percent',
        discountValue: 100,
        expiryDate: new Date(Date.now() + 90 * 86400000),
        usageLimit: 25,
        usedCount: 2,
        isActive: true,
      },
    ]);

    // 9. Dynamic Registration Form Fields (matching modal mockup)
    await FormField.insertMany([
      {
        eventId: liveEvent._id,
        name: 'jobRole',
        label: 'Job Role',
        type: 'dropdown',
        placeholder: 'Select Role',
        required: true,
        options: [
          'Product Designer',
          'UI/UX Designer',
          'Frontend Engineer',
          'Creative Director',
          'Founder / CEO',
          'Student',
        ],
        width: 'half',
        order: 0,
      },
      {
        eventId: liveEvent._id,
        name: 'company',
        label: 'Company / Studio',
        type: 'text',
        placeholder: 'e.g., Nova Design Studio',
        required: false,
        width: 'half',
        order: 1,
      },
      {
        eventId: liveEvent._id,
        name: 'dietaryNotes',
        label: 'Dietary / Accessibility Notes',
        type: 'textarea',
        placeholder: 'Optional preferences for lunch & seating...',
        required: false,
        width: 'full',
        order: 2,
      },
    ]);

    // 10. Sample Registrations (matching Admin Dashboard screenshot + 30-day trends)
    const sampleAttendees = [
      {
        code: 'VIBE-RAHL01',
        name: 'Rahul Sharma',
        email: 'rahul.sharma@example.com',
        phone: '+91 98201 11223',
        ticket: generalTicket,
        qty: 1,
        status: 'paid',
        daysAgo: 0,
        event: liveEvent,
      },
      {
        code: 'VIBE-PRIY02',
        name: 'Priya Patel',
        email: 'priya.patel@example.com',
        phone: '+91 98202 22334',
        ticket: earlyBirdTicket,
        qty: 1,
        status: 'paid',
        daysAgo: 0,
        event: liveEvent,
      },
      {
        code: 'VIBE-AMIT03',
        name: 'Amit Kumar',
        email: 'amit.kumar@example.com',
        phone: '+91 98203 33445',
        ticket: earlyBirdTicket,
        qty: 1,
        status: 'pending',
        daysAgo: 1,
        event: workshopEvent,
      },
      {
        code: 'VIBE-SARA04',
        name: "Sarah D'Souza",
        email: 'sarah.dsouza@example.com',
        phone: '+91 98204 44556',
        ticket: vipTicket,
        qty: 1,
        status: 'failed',
        daysAgo: 1,
        event: liveEvent,
      },
      {
        code: 'VIBE-ARJN05',
        name: 'Arjun Malhotra',
        email: 'arjun.m@example.com',
        phone: '+91 98205 55667',
        ticket: generalTicket,
        qty: 2,
        status: 'paid',
        daysAgo: 3,
        event: liveEvent,
        checkedIn: true,
      },
      {
        code: 'VIBE-NEHA06',
        name: 'Neha Kulkarni',
        email: 'neha.k@example.com',
        phone: '+91 98206 66778',
        ticket: vipTicket,
        qty: 1,
        status: 'paid',
        daysAgo: 6,
        event: liveEvent,
      },
      {
        code: 'VIBE-VIKR07',
        name: 'Vikram Singh',
        email: 'vikram.s@example.com',
        phone: '+91 98207 77889',
        ticket: generalTicket,
        qty: 2,
        status: 'paid',
        daysAgo: 11,
        event: liveEvent,
      },
      {
        code: 'VIBE-ANJL08',
        name: 'Anjali Verma',
        email: 'anjali.v@example.com',
        phone: '+91 98208 88990',
        ticket: generalTicket,
        qty: 1,
        status: 'paid',
        daysAgo: 17,
        event: liveEvent,
      },
      {
        code: 'VIBE-SIDH09',
        name: 'Siddharth Rao',
        email: 'siddharth.r@example.com',
        phone: '+91 98209 99001',
        ticket: vipTicket,
        qty: 2,
        status: 'paid',
        daysAgo: 23,
        event: liveEvent,
      },
    ];

    for (const s of sampleAttendees) {
      const subtotal = s.ticket.price * s.qty;
      const gstAmount = Number((subtotal * 0.18).toFixed(2));
      const totalAmount = Number((subtotal + gstAmount).toFixed(2));
      const createdAt = new Date(Date.now() - s.daysAgo * 86400000);

      const reg = await Registration.create({
        ticketCode: s.code,
        eventId: s.event._id,
        ticketTypeId: s.ticket._id,
        ticketName: s.ticket.name,
        quantity: s.qty,
        attendee: {
          fullName: s.name,
          email: s.email,
          phone: s.phone,
          customFields: { jobRole: 'Product Designer', company: 'Vibe Studio' },
        },
        pricing: {
          unitPrice: s.ticket.price,
          subtotal,
          gstPercent: 18,
          gstAmount,
          couponCode: '',
          discountAmount: 0,
          totalAmount,
          currency: 'INR',
        },
        status: s.status,
        checkedIn: Boolean(s.checkedIn),
        checkedInAt: s.checkedIn ? createdAt : null,
        razorpayOrderId: `order_seed_${s.code}`,
        razorpayPaymentId: s.status === 'paid' ? `pay_seed_${s.code}` : '',
        createdAt,
        updatedAt: createdAt,
      });

      if (s.status === 'paid') {
        reg.qrDataUrl = await generateTicketQR({
          ticketCode: reg.ticketCode,
          registrationId: reg._id,
          eventId: reg.eventId,
          attendeeName: reg.attendee.fullName,
        });
        await reg.save();
      }
    }

    console.log('====================================================');
    console.log('[Seed] Database seeded successfully!');
    console.log(`  Live Event : ${liveEvent.title} (/${liveEvent.slug})`);
    console.log(`  Admin Login: ${adminEmail} / ${adminPassword}`);
    console.log('  Coupons    : VIBE500 (₹500 off), WELCOME10 (10% off), FREEVIP (100% off)');
    console.log('====================================================');

    if (disconnect) {
      await mongoose.disconnect();
    }
  } catch (error) {
    console.error('[Seed Error]', error);
    if (disconnect) process.exit(1);
    throw error;
  }
}

if (require.main === module) {
  seedDatabase({ connect: true, disconnect: true }).then(() => process.exit(0));
}

module.exports = { seedDatabase };

