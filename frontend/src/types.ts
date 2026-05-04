export interface User {
  id?: string;
  _id?: string;
  email: string;
  name: string;
}

export interface Video {
  _id: string;
  title: string;
  description?: string;
  genre: string;
  duration?: number;
  thumbnail?: string;
  filename: string;
  views?: number;
  progress?: number;
  uploadedBy?: { name: string };
}

export interface WatchHistoryEntry {
  video: Video;
  progress: number;
  completed?: boolean;
}
