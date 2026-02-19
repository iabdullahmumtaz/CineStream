import mongoose, { type HydratedDocument } from 'mongoose';

export interface IVideo {
  title: string;
  description?: string;
  genre: string;
  duration: number;
  thumbnail?: string;
  filename: string;
  hlsPath?: string;
  uploadedBy?: mongoose.Types.ObjectId;
  featured: boolean;
  views: number;
}

const videoSchema = new mongoose.Schema<IVideo>(
  {
    title: { type: String, required: true },
    description: String,
    genre: { type: String, default: 'Drama' },
    duration: { type: Number, default: 0 },
    thumbnail: String,
    filename: { type: String, required: true },
    hlsPath: String,
    uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    featured: { type: Boolean, default: false },
    views: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export type VideoDocument = HydratedDocument<IVideo>;

export default mongoose.model<IVideo>('Video', videoSchema);
