import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchVideos, fetchGenres } from '../api';

import type { Video } from '../types';

export default function Browse() {
  const [videos, setVideos] = useState<Video[]>([]);
  const [genres, setGenres] = useState<string[]>(['Sci-Fi', 'Drama', 'Action']);
  const [genre, setGenre] = useState('');
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchGenres().then(setGenres).catch(() => {});
  }, []);

  useEffect(() => {
    const params: Record<string, string> = {};
    if (genre) params.genre = genre;
    if (search) params.search = search;
    fetchVideos(params).then(setVideos);
  }, [genre, search]);

  return (
    <div className="page">
      <div className="page-header">
        <h1>Browse</h1>
        <p style={{ color: 'var(--muted)' }}>Explore the full catalog</p>
      </div>
      <div className="filters">
        <input placeholder="Search titles…" value={search} onChange={(e) => setSearch(e.target.value)} />
        <select value={genre} onChange={(e) => setGenre(e.target.value)}>
          <option value="">All Genres</option>
          {genres.map((g) => (
            <option key={g} value={g}>{g}</option>
          ))}
        </select>
      </div>
      <div className="grid">
        {videos.map((v) => (
          <Link key={v._id} to={`/title/${v._id}`} className="poster" style={{ flex: 'unset' }}>
            <img src={v.thumbnail} alt={v.title} />
            <span className="title">{v.title} · {v.genre}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
