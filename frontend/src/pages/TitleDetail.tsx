import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { fetchVideo } from '../api';

import type { Video } from '../types';

export default function TitleDetail() {
  const { id } = useParams<{ id: string }>();
  const [video, setVideo] = useState<Video | null>(null);

  useEffect(() => {
    if (id) fetchVideo(id).then(setVideo).catch(() => setVideo(null));
  }, [id]);

  if (!video) return <div className="page">Loadingâ€¦</div>;

  return (
    <div className="page">
      <div className="title-detail-hero" style={{ backgroundImage: `linear-gradient(to top, #141414 10%, transparent), url(${video.thumbnail})` }}>
        <div className="hero-content">
          <h1>{video.title}</h1>
          <p>{video.description}</p>
          <p style={{ color: 'var(--muted)', marginTop: '0.5rem' }}>{video.genre} Â· {Math.round((video.duration || 0) / 60)} min</p>
          <div className="hero-actions">
            <Link to={`/watch/${video._id}`} className="btn-primary">â–¶ Play</Link>
            <Link to="/browse" className="btn-ghost">Back to Browse</Link>
          </div>
        </div>
      </div>
      <div className="watch-info">
        <h3>About</h3>
        <p style={{ lineHeight: 1.7, marginTop: '0.5rem' }}>{video.description}</p>
        {video.uploadedBy?.name && (
          <p style={{ color: 'var(--muted)', marginTop: '1rem' }}>Uploaded by {video.uploadedBy.name}</p>
        )}
      </div>
    </div>
  );
}


