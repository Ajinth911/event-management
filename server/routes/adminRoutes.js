const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { protectAdmin } = require('../middleware/auth');
const { ticketValidation, couponValidation } = require('../middleware/validation');
const upload = require('../middleware/upload');

// All routes below require valid Admin JWT
router.use(protectAdmin);

// Dashboard
router.get('/dashboard', adminController.getDashboardStats);

// Events
router.get('/events', adminController.listEvents);
router.post('/events', adminController.createEvent);
router.get('/events/:id/editor', adminController.getEventEditorData);
router.put('/events/:id', adminController.updateEvent);
router.post('/events/:id/duplicate', adminController.duplicateEvent);
router.patch('/events/:id/set-live', adminController.setLiveEvent);
router.delete('/events/:id', adminController.deleteEvent);

// Sections, Speakers, Schedule & Form Fields for an Event
router.put('/events/:eventId/sections', adminController.bulkSaveSections);
router.post('/events/:eventId/speakers', adminController.saveSpeaker);
router.delete('/speakers/:id', adminController.deleteSpeaker);
router.post('/events/:eventId/schedule', adminController.saveScheduleItem);
router.delete('/schedule/:id', adminController.deleteScheduleItem);
router.get('/events/:eventId/form-fields', adminController.listFormFields);
router.put('/events/:eventId/form-fields', adminController.saveFormFields);

// Tickets & Pricing
router.get('/tickets', adminController.listTickets);
router.post('/tickets', ticketValidation, adminController.createTicket);
router.put('/tickets/:id', adminController.updateTicket);
router.delete('/tickets/:id', adminController.deleteTicket);

// Coupons
router.get('/coupons', adminController.listCoupons);
router.post('/coupons', couponValidation, adminController.createCoupon);
router.put('/coupons/:id', adminController.updateCoupon);
router.delete('/coupons/:id', adminController.deleteCoupon);

// Registrations & Check-in
router.get('/registrations', adminController.listRegistrations);
router.get('/registrations/export', adminController.exportRegistrationsCsv);
router.post('/registrations/:id/resend-email', adminController.resendTicketEmail);
router.post('/checkin', adminController.checkInAttendee);

// Theme & Site Settings
router.get('/settings', adminController.getSettings);
router.put('/settings', adminController.updateSettings);

// Media Upload
router.post('/upload', upload.single('image'), adminController.uploadMedia);

module.exports = router;

