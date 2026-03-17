import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getUser, logout } from '../api';

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const user = getUser();
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header className={`navbar ${scrolled ? 'scrolled' : ''}`}>
      <Link to="/" className="logo">CINESTREAM</Link>
      <nav className="nav-links">
        <Link to="/">Home</Link>
        <Link to="/browse">Browse</Link>
        {user && <Link to="/upload">Upload</Link>}
        {user ? (
          <>
            <span style={{ color: 'var(--muted)' }}>{user.name}</span>
            <button className="btn-ghost" onClick={() => { logout(); navigate('/login'); }}>Sign out</button>
          </>
        ) : (
          <Link to="/login">Sign In</Link>
        )}
      </nav>
    </header>
  );
}
