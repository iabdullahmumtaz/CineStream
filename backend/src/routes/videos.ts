import { Router } from 'express';
import fs from 'fs';
import path from 'path';
import multer from 'multer';
import Video from '../models/Video.js';
import WatchHistory from '../models/WatchHistory.js';
import { authRequired, authOptional } from '../middleware/auth.js';
import { tryTranscode } from '../services/transcode.js';

const router = Router();
const uploadDir = process.env.UPLOAD_DIR || './uploads';
const mediaDir = path.join(path.dirname(uploadDir), 'media');
fs.mkdirSync(uploadDir, { recursive: true });
fs.mkdirSync(mediaDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename: (_req, file, cb) => {
    const unique = `${Date.now()}-${file.originalname.replace(/\s+/g, '_')}`;
    cb(null, unique);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: (parseInt(process.env.MAX_UPLOAD_MB || '500', 10)) * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (file.mimetype.startsWith('video/')) cb(null, true);
    else cb(new Error('Only video files allowed'));
  },
});

router.get('/', authOptional, async (req, res) => {
  const { genre, search } = req.query;
  const filter: Record<string, unknown> = {};
  if (typeof genre === 'string') filter.genre = genre;
  if (typeof search === 'string') filter.title = { $regex: search, $options: 'i' };
  const videos = await Video.find(filter).sort({ createdAt: -1 }).populate('uploadedBy', 'name');
  res.json(videos);
});

router.get('/featured', async (_req, res) => {
  const videos = await Video.find({ featured: true }).limit(6);
  if (!videos.length) {
    const fallback = await Video.find().sort({ views: -1 }).limit(6);
    return res.json(fallback);
  }
  res.json(videos);
});

router.get('/genres', async (_req, res) => {
  const genres = await Video.distinct('genre');
  res.json(genres.filter(Boolean).sort());
});

router.get('/history/me', authRequired, async (req, res) => {
  const history = await WatchHistory.find({ user: req.userId })
    .sort({ watchedAt: -1 })
    .populate('video');
  res.json(history);
});

router.get('/:id', async (req, res) => {
  const video = await Video.findById(req.params.id).populate('uploadedBy', 'name');
  if (!video) return res.status(404).json({ error: 'Video not found' });
  res.json(video);
});

router.post('/upload', authRequired, upload.single('video'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No video file' });
    const { title, description, genre } = req.body;
    const video = await Video.create({
      title: title || req.file.originalname,
      description,
      genre: genre || 'Drama',
      filename: req.file.filename,
      uploadedBy: req.userId,
      thumbnail: `https://picsum.photos/seed/${Date.now()}/640/360`,
    });

    const hlsRel = await tryTranscode(video, uploadDir, mediaDir);
    if (hlsRel) {
      video.hlsPath = hlsRel;
      await video.save();
    }

    res.status(201).json(video);
  } catch (err) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Server error' });
  }
});

router.get('/:id/stream', async (req, res) => {
  const video = await Video.findById(req.params.id);
  if (!video) return res.status(404).json({ error: 'Not found' });

  if (video.hlsPath && req.query.format === 'hls') {
    const rel = video.hlsPath.replace(mediaDir, '').replace(/^\//, '');
    return res.redirect(`/media/${path.basename(path.dirname(video.hlsPath))}/${path.basename(video.hlsPath)}`);
  }

  const filePath = path.join(uploadDir, video.filename);
  if (!fs.existsSync(filePath)) {
    const fallback = 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4';
    return res.redirect(fallback);
  }

  const stat = fs.statSync(filePath);
  const range = req.headers.range;

  if (range) {
    const parts = range.replace(/bytes=/, '').split('-');
    const start = parseInt(parts[0], 10);
    const end = parts[1] ? parseInt(parts[1], 10) : stat.size - 1;
    res.writeHead(206, {
      'Content-Range': `bytes ${start}-${end}/${stat.size}`,
      'Accept-Ranges': 'bytes',
      'Content-Length': end - start + 1,
      'Content-Type': 'video/mp4',
    });
    fs.createReadStream(filePath, { start, end }).pipe(res);
  } else {
    res.writeHead(200, {
      'Content-Length': stat.size,
      'Content-Type': 'video/mp4',
    });
    fs.createReadStream(filePath).pipe(res);
  }

  video.views += 1;
  await video.save();
});

router.post('/:id/progress', authRequired, async (req, res) => {
  const { progress, completed } = req.body;
  const entry = await WatchHistory.findOneAndUpdate(
    { user: req.userId, video: req.params.id },
    { progress, completed: !!completed, watchedAt: new Date() },
    { upsert: true, new: true }
  );
  res.json(entry);
});

export default router;
