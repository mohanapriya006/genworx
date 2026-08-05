import DoctorProfile from '../models/DoctorProfile.js';

async function getProfile(doctorId) {
  return DoctorProfile.findOne({ user: doctorId });
}

export async function getMyProfile(req, res, next) {
  try {
    const profile = await getProfile(req.user._id);
    res.json({ profile });
  } catch (error) {
    next(error);
  }
}

export async function createService(req, res, next) {
  try {
    const { name, durationMinutes, price = 0 } = req.body;
    const duration = Number(durationMinutes);
    const servicePrice = Number(price);

    if (!name?.trim() || !Number.isFinite(duration) || duration < 5 || duration > 480 || !Number.isFinite(servicePrice) || servicePrice < 0) {
      return res.status(400).json({ message: 'Provide a service name, a duration between 5 and 480 minutes, and a valid price.' });
    }

    const profile = await getProfile(req.user._id);
    if (!profile) return res.status(404).json({ message: 'Doctor profile not found.' });

    profile.services.push({ name: name.trim(), durationMinutes: duration, price: servicePrice });
    await profile.save();
    res.status(201).json({ profile });
  } catch (error) {
    next(error);
  }
}

export async function deleteService(req, res, next) {
  try {
    const profile = await getProfile(req.user._id);
    if (!profile) return res.status(404).json({ message: 'Doctor profile not found.' });

    const service = profile.services.id(req.params.serviceId);
    if (!service) return res.status(404).json({ message: 'Service not found.' });

    service.deleteOne();
    await profile.save();
    res.json({ profile });
  } catch (error) {
    next(error);
  }
}
