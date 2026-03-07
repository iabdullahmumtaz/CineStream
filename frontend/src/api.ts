import type { User, Video, WatchHistoryEntry } from './types';

const API = import.meta.env.VITE_API_URL || 'http://localhost:6017';

function headers(): HeadersInit {
  const token = localStorage.getItem('cinestream_token');
  return {
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

export async function login(email: string, password: string) {
  const res = await fetch(`${API}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  if (!res.ok) throw new Error('Login failed');
  const data = (await res.json()) as { token: string; user: User };
  localStorage.setItem('cinestream_token', data.token);
  localStorage.setItem('cinestream_user', JSON.stringify(data.user));
  return data;
}

export async function register(email: string, password: string, name: string) {
  const res = await fetch(`${API}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password, name }),
  });
  if (!res.ok) throw new Error('Registration failed');
  const data = (await res.json()) as { token: string; user: User };
  localStorage.setItem('cinestream_token', data.token);
  localStorage.setItem('cinestream_user', JSON.stringify(data.user));
  return data;
}

export function logout() {
  localStorage.removeItem('cinestream_token');
  localStorage.removeItem('cinestream_user');
}

export function getUser(): User | null {
  const raw = localStorage.getItem('cinestream_user');
  return raw ? (JSON.parse(raw) as User) : null;
}

export async function fetchVideos(params: Record<string, string> = {}): Promise<Video[]> {
  const q = new URLSearchParams(params).toString();
  const res = await fetch(`${API}/api/videos?${q}`);
  return res.json();
}

export async function fetchFeatured(): Promise<Video[]> {
  const res = await fetch(`${API}/api/videos/featured`);
  return res.json();
}

export async function fetchVideo(id: string): Promise<Video> {
  const res = await fetch(`${API}/api/videos/${id}`);
  if (!res.ok) throw new Error('Not found');
  return res.json();
}

export function streamUrl(id: string) {
  return `${API}/api/videos/${id}/stream`;
}

export async function fetchGenres(): Promise<string[]> {
  const res = await fetch(`${API}/api/videos/genres`);
  return res.json();
}

export async function fetchHistory(): Promise<WatchHistoryEntry[]> {
  const res = await fetch(`${API}/api/videos/history/me`, { headers: headers() });
  if (!res.ok) return [];
  return res.json();
}

export async function saveProgress(id: string, progress: number, completed: boolean) {
  await fetch(`${API}/api/videos/${id}/progress`, {
    method: 'POST',
    headers: { ...headers(), 'Content-Type': 'application/json' },
    body: JSON.stringify({ progress, completed }),
  });
}

export async function uploadVideo(formData: FormData): Promise<Video> {
  const res = await fetch(`${API}/api/videos/upload`, {
    method: 'POST',
    headers: headers(),
    body: formData,
  });
  if (!res.ok) {
    const err = (await res.json()) as { error?: string };
    throw new Error(err.error || 'Upload failed');
  }
  return res.json();
}
