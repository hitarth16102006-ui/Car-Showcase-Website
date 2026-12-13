import { useEffect, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import useLocalStorage from '../hooks/useLocalStorage';
import { useCars } from '../context/CarContext';

const links = [
  { to: '/', label: 'Home', end: true },
  { to: '/cars', label: 'Cars' },
  { to: '/compare', label: 'Compare' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' }
];

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [theme, setTheme] = useLocalStorage('autoverse:theme', 'dark');
  const { garage, comparison, user, logout } = useCars();

  useEffect(() => {
    document.body.classList.toggle('light-theme', theme === 'light');
  }, [theme]);

  const toggleTheme = () => {
    setTheme((current) => (current === 'dark' ? 'light' : 'dark'));
  };

  return (
    <header className="header av-header">
      <nav className={`navbar ${menuOpen ? 'menu-open' : ''}`} aria-label="Main navigation">
        <Link className="nav-logo-link" to="/" aria-label="AUTOVERSE home" onClick={() => setMenuOpen(false)}>
          <span className="logo-auto">AUTO</span><span className="logo-verse">VERSE</span>
        </Link>
        <div className={`nav-center ${menuOpen ? 'open' : ''}`}>
          <ul className="nav-links">
            {links.map(({ to, label, end }) => (
              <li key={to}>
                <NavLink to={to} end={end} onClick={() => setMenuOpen(false)}>
                  {label}
                  {label === 'Compare' && comparison.length > 0 && (
                    <span className="av-nav-count">{comparison.length}</span>
                  )}
                </NavLink>
              </li>
            ))}
            <li>
              <NavLink to="/garage" onClick={() => setMenuOpen(false)}>
                Garage{garage.length > 0 && <span className="av-nav-count">{garage.length}</span>}
              </NavLink>
            </li>
          </ul>
        </div>
        <div className="nav-buttons">
          {user ? (
            <>
              <Link className="login-btn" to="/admin" onClick={() => setMenuOpen(false)}>Add a car</Link>
              <button type="button" className="signup-btn" onClick={() => { setMenuOpen(false); logout(); }}>Sign out</button>
            </>
          ) : (
            <>
              <Link className="login-btn" to="/login" onClick={() => setMenuOpen(false)}>Sign in</Link>
              <Link className="signup-btn" to="/signup" onClick={() => setMenuOpen(false)}>Join us</Link>
            </>
          )}
          <button
            type="button"
            className="theme-toggle"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
          >
            {theme === 'dark' ? '☼' : '☾'}
          </button>
        </div>
        <button
          type="button"
          className={`menu-toggle ${menuOpen ? 'active' : ''}`}
          onClick={() => setMenuOpen((open) => !open)}
          aria-expanded={menuOpen}
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
        >
          <span /><span /><span />
        </button>
      </nav>
    </header>
  );
}
