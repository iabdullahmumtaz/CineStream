import { useState, type ChangeEvent, type FormEvent } from 'react';
import type { Video } from '../types';
import { useNavigate } from 'react-router-dom';
import { uploadVideo, getUser } from '../api';

export default function Upload() {
  const user = getUser();
  const navigate = useNavigate();
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState('');
  const [genre, setGenre] = useState('Drama');
  const [desc, setDesc] = useState('');
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(false);

  if (!user) {
    return (
      <div className="page page-header">
        <p>Please <a href="/login" style={{ color: 'var(--red)' }}>sign in</a> to upload videos.</p>
      </div>
    );
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!file) return setStatus('Select a video file');
    setLoading(true);
    const fd = new FormData();
    fd.append('video', file);
    fd.append('title', title || file.name);
    fd.append('genre', genre);
    fd.append('description', desc);
    try {
      const v: Video = await uploadVideo(fd);
      setStatus('Uploaded! HLS transcode runs if ffmpeg is available.');
      setTimeout(() => navigate(`/watch/${v._id}`), 1500);
    } catch (err) {
      setStatus(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="page">
      <div className="page-header"><h1>Upload Video</h1></div>
      <form className="upload-form" onSubmit={handleSubmit}>
        <input type="file" accept="video/*" onChange={(e: ChangeEvent<HTMLInputElement>) => setFile(e.target.files?.[0] ?? null)} />
        <input placeholder="Title" value={title} onChange={(e) => setTitle(e.target.value)} />
        <select value={genre} onChange={(e) => setGenre(e.target.value)}>
          {['Drama', 'Sci-Fi', 'Action', 'Comedy', 'Documentary'].map((g) => (
            <option key={g}>{g}</option>
          ))}
        </select>
        <textarea placeholder="Description" rows={3} value={desc} onChange={(e) => setDesc(e.target.value)} />
        <button type="submit" className="btn-primary" disabled={loading}>
          {loading ? 'Uploading…' : 'Upload'}
        </button>
        {status && <p style={{ color: 'var(--muted)' }}>{status}</p>}
      </form>
    </div>
  );
}
