import { useState, useRef, useEffect } from 'react';
import { ChevronDown } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';

export default function CountryPicker() {
  const { country, countries, setCountryIso } = useApp();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  return (
    <div className="picker" ref={ref}>
      <button className="picker-btn" onClick={() => setOpen(o => !o)} aria-haspopup="listbox" aria-expanded={open}>
        <span className="picker-flag">{country.flag}</span>
        <span className="picker-label">{country.iso}</span>
        <ChevronDown size={14} />
      </button>
      {open && (
        <ul className="picker-menu" role="listbox">
          {countries.map(c => (
            <li key={c.iso}>
              <button
                className={`picker-item${c.iso === country.iso ? ' active' : ''}`}
                onClick={() => { setCountryIso(c.iso); setOpen(false); }}
                role="option"
                aria-selected={c.iso === country.iso}
              >
                <span>{c.flag}</span>
                <span>{c.name}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
