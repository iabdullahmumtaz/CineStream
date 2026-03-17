import { useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import { fetchVideo, streamUrl, saveProgress, fetchHistory } from '../api';
import type { Video } from '../types';

export default function Watch() {
  const { id } = useParams<{ id: string }>();
  const [video, setVideo] = useState<Video | null>(null);
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (!id) return;
    fetchVideo(id).then(setVideo);
    fetchHistory().then((history) => {
      const entry = history.find((h) => h.video?._id === id);
      if (entry?.progress && ref.current) ref.current.currentTime = entry.progress;
    });
  }, [id]);

  useEffect(() => {
    const el = ref.current;
    if (!el || !id) return;
    const onTime = () => {
      if (el.currentTime > 5) {
        saveProgress(id, el.currentTime, el.currentTime / (el.duration || 1) > 0.9);
      }
    };
    el.addEventListener('timeupdate', onTime);
    return () => el.removeEventListener('timeupdate', onTime);
  }, [id, video]);

  if (!video) return <div className="page">Loading…</div>;

  return (
    <div className="page">
      <div className="player-wrap">
        <video ref={ref} controls autoPlay poster={video.thumbnail} src={streamUrl(id!)} />
      </div>
      <div className="watch-info">
        <h1>{video.title}</h1>
        <p style={{ color: 'var(--muted)' }}>{video.genre} · {video.views} views</p>
        <p style={{ marginTop: '1rem', lineHeight: 1.6 }}>{video.description}</p>
      </div>
    </div>
  );
}
