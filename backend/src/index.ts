import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import path from 'path';
import fs from 'fs';
import authRoutes from './routes/auth.js';
import videoRoutes from './routes/videos.js';
import Video from './models/Video.js';
import User from './models/User.js';

const app = express();
const PORT = process.env.PORT || 6017;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/cinestream';
const mediaDir = path.join(process.cwd(), 'media');

app.use(cors());
app.use(express.json());
app.use('/media', express.static(mediaDir));

app.get('/health', (_req, res) => res.json({ status: 'ok', service: 'CineStream' }));
app.use('/api/auth', authRoutes);
app.use('/api/videos', videoRoutes);

async function seedIfEmpty() {
  const count = await Video.countDocuments();
  if (count > 0) return;

  let user = await User.findOne({ email: 'demo@cinestream.app' });
  if (!user) {
    user = await User.create({ email: 'demo@cinestream.app', password: 'demo1234', name: 'Demo User' });
  }

  await Video.insertMany([
    {
      title: 'Midnight Horizon',
      description: 'A lone pilot crosses the edge of known space.',
      genre: 'Sci-Fi',
      duration: 7200,
      thumbnail: 'https://picsum.photos/seed/midnight/640/360',
      filename: 'placeholder.mp4',
      featured: true,
      uploadedBy: user._id,
    },
    {
      title: 'Glass Harbor',
      description: 'Secrets surface in a coastal town after a storm.',
      genre: 'Drama',
      duration: 5400,
      thumbnail: 'https://picsum.photos/seed/glass/640/360',
      filename: 'placeholder2.mp4',
      featured: true,
      uploadedBy: user._id,
    },
    {
      title: 'Neon Drift',
      description: 'Street racers fight for control of the underground circuit.',
      genre: 'Action',
      duration: 6000,
      thumbnail: 'https://picsum.photos/seed/neon/640/360',
      filename: 'placeholder3.mp4',
      featured: false,
      uploadedBy: user._id,
    },
  ]);
  console.log('[Seed] Demo catalog created');
}

async function start() {
  await mongoose.connect(MONGODB_URI);
  console.log('[MongoDB] Connected');
  await seedIfEmpty();
  fs.mkdirSync(mediaDir, { recursive: true });
  app.listen(PORT, () => console.log(`CineStream API on http://localhost:${PORT}`));
}

start().catch((err) => {
  console.error(err);
  process.exit(1);
});
