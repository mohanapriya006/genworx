// Testing AIMO GitHub code review integration

import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import DoctorProfile from '../models/DoctorProfile.js';
import { generateToken } from '../utils/generateToken.js';

function userResponse(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role
  };
}

export async function register(req, res, next) {
  try {
    const { name, email, phone, password, role } = req.body;

    if (!name || !email || !phone || !password || !role) {
      return res.status(400).json({ message: 'Name, email, phone, password, and role are required.' });
    }

    if (!['doctor', 'patient'].includes(role)) {
      return res.status(400).json({ message: 'Role must be doctor or patient.' });
    }

    const existingUser = await User.findOne({ email: email.toLowerCase() });

    if (existingUser) {
      return res.status(409).json({ message: 'An account with this email already exists.' });
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const user = await User.create({
      name,
      email,
      phone,
      passwordHash,
      role
    });

    // A doctor gets an empty profile now and can add specialties/services later.
    if (role === 'doctor') {
      await DoctorProfile.create({
        user: user._id,
        specialties: [],
        services: []
      });
    }

    const token = generateToken(user);

    res.status(201).json({
      token,
      user: userResponse(user)
    });
  } catch (error) {
    next(error);
  }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    const user = await User.findOne({ email: email.toLowerCase() }).select('+passwordHash');

    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      return res.status(401).json({ message: 'Incorrect email or password.' });
    }

    if (!user.isActive) {
      return res.status(403).json({ message: 'This account has been disabled.' });
    }

    const token = generateToken(user);

    res.json({
      token,
      user: userResponse(user)
    });
  } catch (error) {
    next(error);
  }
}

export function getMe(req, res) {
  res.json({ user: userResponse(req.user) });
}
