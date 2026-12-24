import { NavLink, Outlet } from 'react-router-dom';
import { useEffect } from 'react';
import { useProgress } from '../store/progress';

const links = [
  { to: '/', label: 'Home' },
  { to: '/courses', label: 'Courses' },
  { to: '/review', label: 'Review' },
  { to: '/profile', label: 'Profile' },
  { to: '/team', label: 'Team' },
];

export function Layout() {
  const theme = useProgress((state) => state.theme);
  const muted = useProgress((state) => state.muted);
  const setTheme = useProgress((state) => state.setTheme);
  const toggleMuted = useProgress((state) => state.toggleMuted);
  const hydrateClock = useProgress((state) => state.hydrateClock);
  const hearts = useProgress((state) => state.hearts);
  const streak = useProgress((state) => state.streak);
  const xp = useProgress((state) => state.xp);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  useEffect(() => {
    hydrateClock();
  }, [hydrateClock]);

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <header className="site-header">
        <div className="nav-inner">
          <NavLink to="/" className="brand">
            <img className="brand-mark" src="/favicon.svg" alt="" />
            <span>
              Samskrita Bharati
              <small>Language Academy</small>
            </span>
          </NavLink>
          <nav className="nav-links" aria-label="Primary">
            {links.map((link) => (
              <NavLink key={link.to} to={link.to} end={link.to === '/'}>
                {link.label}
              </NavLink>
            ))}
          </nav>
          <div className="nav-tools">
            <span className="muted" aria-label={`${streak} day streak`}>
              🔥 {streak}
            </span>
            <span className="muted" aria-label={`${xp} experience points`}>
              ✦ {xp}
            </span>
            <span className="hearts" aria-label={`${hearts} hearts remaining`}>
              ♥ {hearts}
            </span>
            <button
              type="button"
              className="icon-btn"
              onClick={toggleMuted}
              aria-pressed={muted}
              aria-label={muted ? 'Unmute sounds' : 'Mute sounds'}
            >
              {muted ? 'Muted' : 'Sound'}
            </button>
            <button
              type="button"
              className="icon-btn"
              onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
              aria-label={
                theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme'
              }
            >
              {theme === 'light' ? 'Dark' : 'Light'}
            </button>
          </div>
        </div>
      </header>
      <main id="main" className="page">
        <Outlet />
      </main>
      <footer className="site-footer">
        <span>© 2024 Samskrita Bharati</span>
        <span>Sanskrit · Español · Français</span>
      </footer>
    </div>
  );
}
