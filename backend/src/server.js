// import express from "express";
// import "dotenv/config";
// import { connectDatabase } from "./config/db.js";

// const app = express();

// app.use(express.json());

// connectDatabase();

// app.get("/", (req, res) => {
//   res.send("Server Running");
// });

// const PORT = process.env.PORT || 5000;

// app.listen(PORT, () => {
//   console.log(`Server running on port ${PORT}`);
// });


import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { connectDatabase } from './config/db.js';
import authRoutes from './routes/authRoutes.js';
import slotRoutes from './routes/slotRoutes.js';
import doctorProfileRoutes from './routes/doctorProfileRoutes.js';

const app = express();
const port = process.env.PORT || 5000;

app.use(cors({ origin: 'http://localhost:5173' }));
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({ message: 'Appointment API is running.' });
});

app.use('/api/auth', authRoutes);
app.use('/api/slots', slotRoutes);
app.use('/api/doctor-profile', doctorProfileRoutes);

app.use((error, req, res, next) => {
  console.error(error);

  if (error.code === 11000) {
    return res.status(409).json({ message: 'A duplicate record already exists.' });
  }

  if (error.name === 'ValidationError') {
    const message = Object.values(error.errors).map((item) => item.message).join(' ');
    return res.status(400).json({ message });
  }

  if (error.name === 'CastError') {
    return res.status(400).json({ message: 'One of the submitted values is invalid.' });
  }

  res.status(500).json({ message: 'Unable to save this request. Please try again.' });
});

connectDatabase()
  .then(() => {
    app.listen(port, () => {
      console.log(`API running at http://localhost:${port}`);
    });
  })
  .catch((error) => {
    console.error('Database startup failed:', error.message);
    process.exit(1);
  });
