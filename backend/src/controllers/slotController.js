import Slot from '../models/Slot.js';
import DoctorProfile from '../models/DoctorProfile.js';
import mongoose from 'mongoose';

async function getDoctorService(doctorId, serviceId) {
  const profile = await DoctorProfile.findOne({ user: doctorId });

  if (!profile) return null;

  return profile.services.id(serviceId);
}

async function hasOverlappingSlot({ doctorId, startAt, endAt, excludeSlotId = null }) {
  const query = {
    doctor: doctorId,
    startAt: { $lt: endAt },
    endAt: { $gt: startAt },
    status: { $in: ['open', 'booked', 'blocked'] }
  };

  if (excludeSlotId) {
    query._id = { $ne: excludeSlotId };
  }

  return Slot.exists(query);
}

export async function createSlot(req, res, next) {
  try {
    const { serviceId, startAt, endAt } = req.body;
    const start = new Date(startAt);
    const end = new Date(endAt);

    if (!serviceId || !mongoose.isValidObjectId(serviceId) || Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
      return res.status(400).json({ message: 'serviceId, startAt, and endAt are required.' });
    }

    if (start <= new Date() || end <= start) {
      return res.status(400).json({ message: 'Choose a valid future start and end time.' });
    }

    const service = await getDoctorService(req.user._id, new mongoose.Types.ObjectId(serviceId));

    if (!service || !service.isActive) {
      return res.status(400).json({ message: 'The selected service does not belong to this doctor.' });
    }

    const overlapExists = await hasOverlappingSlot({
      doctorId: req.user._id,
      startAt: start,
      endAt: end
    });

    if (overlapExists) {
      return res.status(409).json({ message: 'This time overlaps an existing slot.' });
    }

    const slot = await Slot.create({
      doctor: req.user._id,
      serviceId,
      startAt: start,
      endAt: end
    });

    res.status(201).json({ slot });
  } catch (error) {
    next(error);
  }
}

export async function getMySlots(req, res, next) {
  try {
    const slots = await Slot.find({ doctor: req.user._id }).sort({ startAt: 1 });
    res.json({ slots });
  } catch (error) {
    next(error);
  }
}

export async function updateSlot(req, res, next) {
  try {
    const slot = await Slot.findOne({ _id: req.params.slotId, doctor: req.user._id });

    if (!slot) {
      return res.status(404).json({ message: 'Slot not found.' });
    }

    if (slot.status !== 'open') {
      return res.status(409).json({ message: 'Booked, blocked, or expired slots cannot be edited.' });
    }

    const start = req.body.startAt ? new Date(req.body.startAt) : slot.startAt;
    const end = req.body.endAt ? new Date(req.body.endAt) : slot.endAt;
    const serviceId = req.body.serviceId || slot.serviceId;

    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || start <= new Date() || end <= start) {
      return res.status(400).json({ message: 'Choose a valid future start and end time.' });
    }

    const service = await getDoctorService(req.user._id, serviceId);

    if (!service || !service.isActive) {
      return res.status(400).json({ message: 'Invalid service.' });
    }

    const overlapExists = await hasOverlappingSlot({
      doctorId: req.user._id,
      startAt: start,
      endAt: end,
      excludeSlotId: slot._id
    });

    if (overlapExists) {
      return res.status(409).json({ message: 'This time overlaps an existing slot.' });
    }

    slot.startAt = start;
    slot.endAt = end;
    slot.serviceId = serviceId;

    await slot.save();
    res.json({ slot });
  } catch (error) {
    next(error);
  }
}

export async function deleteSlot(req, res, next) {
  try {
    const slot = await Slot.findOne({ _id: req.params.slotId, doctor: req.user._id });

    if (!slot) {
      return res.status(404).json({ message: 'Slot not found.' });
    }

    if (slot.status !== 'open') {
      return res.status(409).json({ message: 'Booked, blocked, or expired slots cannot be deleted.' });
    }

    await slot.deleteOne();
    res.json({ message: 'Slot deleted successfully.' });
  } catch (error) {
    next(error);
  }
}
