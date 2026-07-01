const Event = require('../models/event.model');
const EventRegistration = require('../models/eventRegistration.model');
const { createNotification } = require('../utils/notify');
const { getPagination, buildPaginationMeta } = require('../utils/pagination');

const getEvents = async (req, res, next) => {
  try {
    const { page, limit, skip } = getPagination(req.query);
    const filter = { status: 'published' };
    const [events, total] = await Promise.all([
      Event.find(filter).sort({ startAt: 1 }).skip(skip).limit(limit).populate('organizer', 'name email role'),
      Event.countDocuments(filter),
    ]);
    res.json({ success: true, data: { events, pagination: buildPaginationMeta(page, limit, total) } });
  } catch (error) {
    next(error);
  }
};

const createEvent = async (req, res, next) => {
  try {
    const allowed = ['faculty', 'placement', 'admin', 'alumni'];
    if (!allowed.includes(req.user.role)) {
      return res.status(403).json({ success: false, message: 'Not allowed' });
    }
    const event = await Event.create({ ...req.body, organizer: req.user._id });
    res.status(201).json({ success: true, data: { event } });
  } catch (error) {
    next(error);
  }
};

const registerForEvent = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ success: false, message: 'Event not found' });

    if (event.capacity && event.attendeesCount >= event.capacity) {
      return res.status(400).json({ success: false, message: 'Event is full' });
    }

    let registration;
    try {
      registration = await EventRegistration.create({ event: event._id, user: req.user._id });
    } catch (error) {
      if (error.code === 11000) {
        return res.status(409).json({ success: false, message: 'Already registered' });
      }
      throw error;
    }

    // Atomic, capacity-guarded increment closes the race window multiple concurrent
    // registrations near capacity would otherwise hit with a read-then-write update.
    const updatedEvent = await Event.findOneAndUpdate(
      {
        _id: event._id,
        $or: [
          { capacity: null },
          { capacity: { $exists: false } },
          { $expr: { $lt: ['$attendeesCount', '$capacity'] } },
        ],
      },
      { $inc: { attendeesCount: 1 } },
      { new: true },
    );

    if (!updatedEvent) {
      await registration.deleteOne();
      return res.status(400).json({ success: false, message: 'Event is full' });
    }

    await createNotification({
      recipient: event.organizer,
      actor: req.user._id,
      type: 'event',
      title: 'New event registration',
      body: `${req.user.name} registered for ${event.title}`,
      reference: registration._id,
      referenceModel: 'EventRegistration',
      io: req.app.get('io'),
    });

    res.status(201).json({ success: true, data: { registration } });
  } catch (error) {
    next(error);
  }
};

const getMyRegistrations = async (req, res, next) => {
  try {
    const registrations = await EventRegistration.find({ user: req.user._id })
      .populate('event')
      .sort({ createdAt: -1 });
    res.json({ success: true, data: { registrations } });
  } catch (error) {
    next(error);
  }
};

module.exports = { getEvents, createEvent, registerForEvent, getMyRegistrations };
