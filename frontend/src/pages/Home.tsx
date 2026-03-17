import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchFeatured, fetchVideos, fetchHistory, fetchGenres } from '../api';
import VideoRow from '../components/VideoRow';
import type { Video, WatchHistoryEntry } from '../types';

export default function Home() {
  const [featured, setFeatured] = useState<Video[]>([]);
  const [all, setAll] = useState<Video[]>([]);
  const [history, setHistory] = useState<WatchHistoryEntry[]>([]);
  const [genres, setGenres] = useState<string[]>([]);
  const hero = featured[0];

  useEffect(() => {
    fetchFeatured().then(setFeatured);
    fetchVideos().then(setAll);
    fetchHistory().then(setHistory);
    fetchGenres().then(setGenres).catch(() => setGenres(['Sci-Fi', 'Drama', 'Action']));
  }, []);

  const byGenre = (g: string) => all.filter((v) => v.genre === g);
  const historyVideos: Video[] = history
    .filter((h) => h.video?._id)
    .map((h) => ({ ...h.video, progress: h.progress }));

  return (
    <section>
      {hero && (
        <section className="hero" style={{ backgroundImage: `url(${hero.thumbnail})` }}>
          <div className="hero-content">
            <h1>{hero.title}</h1>
            <p>{hero.description}</p>
            <div className="hero-actions">
              <Link to={`/watch/${hero._id}`} className="btn-primary">▶ Play</Link>
              <Link to={`/title/${hero._id}`} className="btn-ghost">More Info</Link>
            </div>
          </div>
        </section>
      )}
      {historyVideos.length > 0 && <VideoRow title="Continue Watching" videos={historyVideos} showProgress />}
      <VideoRow title="Featured" videos={featured} />
      {genres.map((g) => {
        const rows = byGenre(g);
        return rows.length ? <VideoRow key={g} title={g} videos={rows} /> : null;
      })}
    </section>
  );
}
