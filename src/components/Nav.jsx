import { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import { Menu, X, Sun, Moon } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import CountryPicker from './CountryPicker.jsx';
import LanguagePicker from './LanguagePicker.jsx';

export default function Nav() {
  const { t, theme, setTheme } = useApp();
  const [open, setOpen] = useState(false);

  useEffect(() => { setOpen(false); }, []);

  const items = [
    { to: '/', label: t('nav.home'), end: true },
    { to: '/journey', label: t('nav.journey') },
    { to: '/coach', label: t('nav.coach') },
    { to: '/id', label: t('nav.id') },
    { to: '/quiz', label: t('nav.quiz') },
    { to: '/calendar', label: t('nav.calendar') },
    { to: '/map', label: t('nav.map') },
    { to: '/compare', label: t('nav.compare') },
  ];

  return (
    <nav className="nav" role="navigation" aria-label="Main">
      <NavLink to="/" className="nav-logo" onClick={() => setOpen(false)}>
        🏛️ GlobalVoter
      </NavLink>

      <button
        className="hamburger"
        onClick={() => setOpen(o => !o)}
        aria-label={open ? 'Close menu' : 'Open menu'}
        aria-expanded={open}
      >
        {open ? <X size={20} /> : <Menu size={20} />}
      </button>

      <div className={`nav-links${open ? ' open' : ''}`}>
        {items.map(it => (
          <NavLink
            key={it.to}
            to={it.to}
            end={it.end}
            className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
            onClick={() => setOpen(false)}
          >
            {it.label}
          </NavLink>
        ))}
        <div className="nav-tools">
          <CountryPicker />
          <LanguagePicker />
          <button
            className="theme-btn"
            onClick={() => setTheme(t => t === 'dark' ? 'light' : 'dark')}
            aria-label="Toggle theme"
          >
            {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
          </button>
        </div>
      </div>
    </nav>
  );
}
