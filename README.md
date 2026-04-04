# CineStream

Netflix-style video streaming platform with upload, range-request playback, optional HLS transcoding, and watch history.

## Features

- Video upload with JWT authentication
- HTTP range requests for seekable MP4 playback
- HLS transcoding when ffmpeg is installed
- Watch progress tracking per user
- Multi-page UI: home, browse, watch, upload, title detail, login

## Tech Stack

| Layer    | Technology              |
|----------|-------------------------|
| Backend  | TypeScript, Express, Mongoose |
| Frontend | TypeScript, React, Vite, React Router |
| Uploads  | Multer                  |
| Transcode| ffmpeg (optional)       |

## Ports

| Service | Port |
|---------|------|
| UI      | 5017 |
| API     | 6017 |

## Quick Start

```bash
cp .env.example .env
cd backend && npm install
cd ../frontend && npm install
```

Terminal 1: `cd backend && npm run dev`  
Terminal 2: `cd frontend && npm run dev`

- **UI:** http://localhost:5017
- **API:** http://localhost:6017
- Demo: `demo@cinestream.app` / `demo1234`

## Project Structure

```
CineStream/
├── backend/          # Express API + media
├── frontend/         # React streaming UI
├── docker-compose.yml
└── .env.example
```

## License

MIT
