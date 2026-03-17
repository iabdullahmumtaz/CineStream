import { useRef } from 'react';
import { Link } from 'react-router-dom';
import type { Video } from '../types';

interface VideoRowProps {
  title: string;
  videos: Video[];
  showProgress?: boolean;
}

export default function VideoRow({ title, videos, showProgress }: VideoRowProps) {
  const ref = useRef<HTMLDivElement>(null);
  if (!videos?.length) return null;

  const scroll = (dir: number) => {
    ref.current?.scrollBy({ left: dir * 320, behavior: 'smooth' });
  };

  return (
    <section className="row">
      <div className="row-header">
        <h2>{title}</h2>
        <div className="row-controls">
          <button type="button" aria-label="Scroll left" onClick={() => scroll(-1)}>‹</button>
          <button type="button" aria-label="Scroll right" onClick={() => scroll(1)}>›</button>
        </div>
      </div>
      <div className="carousel" ref={ref}>
        {videos.map((v) => (
          <Link key={v._id} to={`/watch/${v._id}`} className="poster">
            <img src={v.thumbnail || `https://picsum.photos/seed/${v._id}/400/225`} alt={v.title} />
            {showProgress && (v.progress ?? 0) > 0 && (
              <div className="progress-bar"><span style={{ width: `${Math.min(100, ((v.progress ?? 0) / (v.duration || 1)) * 100)}%` }} /></div>
            )}
            <span className="title">{v.title}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}
