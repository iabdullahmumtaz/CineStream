import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { login, register } from '../api';

export default function Login() {
  const [mode, setMode] = useState('login');
  const [email, setEmail] = useState('demo@cinestream.app');
  const [password, setPassword] = useState('demo1234');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    try {
      if (mode === 'login') await login(email, password);
      else await register(email, password, name);
      navigate('/');
    } catch {
      setError('Authentication failed');
    }
  }

  return (
    <div className="login-page">
      <div className="login-box">
        <h1>CINESTREAM</h1>
        <form onSubmit={handleSubmit}>
          {mode === 'register' && (
            <input placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} required />
          )}
          <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          {error && <p style={{ color: 'var(--red)' }}>{error}</p>}
          <button type="submit" className="btn-primary">{mode === 'login' ? 'Sign In' : 'Sign Up'}</button>
        </form>
        <p style={{ marginTop: '1rem', color: 'var(--muted)', fontSize: '0.9rem' }}>
          {mode === 'login' ? (
            <>New here? <button type="button" style={{ background: 'none', color: 'var(--red)', padding: 0 }} onClick={() => setMode('register')}>Create account</button></>
          ) : (
            <>Have an account? <button type="button" style={{ background: 'none', color: 'var(--red)', padding: 0 }} onClick={() => setMode('login')}>Sign in</button></>
          )}
        </p>
      </div>
    </div>
  );
}
