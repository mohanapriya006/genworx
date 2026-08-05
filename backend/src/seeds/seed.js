import 'dotenv/config';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { connectDatabase } from '../config/db.js';
import User from '../models/User.js';
import DoctorProfile from '../models/DoctorProfile.js';
import Slot from '../models/Slot.js';

function atUtc(daysFromNow, hour, minute = 0) {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() + daysFromNow);
  date.setUTCHours(hour, minute, 0, 0);
  return date;
}

async function seed() {
  await connectDatabase();

  await Promise.all([User.deleteMany({}), DoctorProfile.deleteMany({}), Slot.deleteMany({})]);

  const passwordHash = await bcrypt.hash('Password123!', 12);
  const [dermatologist, entDoctor, patient] = await User.create([
    { name: 'Dr. Ananya Sharma', email: 'ananya.sharma@example.com', phone: '+919000000001', passwordHash, role: 'doctor' },
    { name: 'Dr. Rahul Mehta', email: 'rahul.mehta@example.com', phone: '+919000000002', passwordHash, role: 'doctor' },
    { name: 'Priya Patel', email: 'priya.patel@example.com', phone: '+919000000003', passwordHash, role: 'patient' }
  ]);

  const skinProfile = await DoctorProfile.create({
    user: dermatologist._id,
    specialties: ['Dermatology', 'Skin Care'],
    clinicName: 'Wellness Clinic',
    services: [
      { name: 'Skin consultation', durationMinutes: 30, price: 600 },
      { name: 'Follow-up consultation', durationMinutes: 15, price: 300 }
    ]
  });
  const entProfile = await DoctorProfile.create({
    user: entDoctor._id,
    specialties: ['ENT'],
    clinicName: 'Wellness Clinic',
    services: [{ name: 'ENT consultation', durationMinutes: 30, price: 650 }]
  });

  const skinConsultation = skinProfile.services[0]._id;
  const entConsultation = entProfile.services[0]._id;

  await Slot.create([
    { doctor: dermatologist._id, serviceId: skinConsultation, startAt: atUtc(1, 4), endAt: atUtc(1, 4, 30) },
    { doctor: dermatologist._id, serviceId: skinConsultation, startAt: atUtc(1, 5), endAt: atUtc(1, 5, 30) },
    { doctor: dermatologist._id, serviceId: skinConsultation, startAt: atUtc(2, 4), endAt: atUtc(2, 4, 30) },
    { doctor: entDoctor._id, serviceId: entConsultation, startAt: atUtc(1, 6), endAt: atUtc(1, 6, 30) },
    { doctor: entDoctor._id, serviceId: entConsultation, startAt: atUtc(2, 6), endAt: atUtc(2, 6, 30) }
  ]);

  console.log(`Seeded 2 doctors, 1 patient, and 5 future slots. Patient ID: ${patient._id}`);
}

seed()
  .catch((error) => {
    console.error('Seed failed:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
