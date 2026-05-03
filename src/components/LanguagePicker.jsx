import { useState, useRef, useEffect } from 'react';
import { ChevronDown, Loader2 } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';

export default function LanguagePicker() {
  const { language, languages, setLang, translating } = useApp();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  return (
    <div className="picker" ref={ref}>
      <button className="picker-btn" onClick={() => setOpen(o => !o)} aria-haspopup="listbox" aria-expanded={open} aria-label="Choose language">
        {translating ? <Loader2 size={14} className="spin" /> : <span className="picker-flag">{language.flag}</span>}
        <span className="picker-label">{language.code.toUpperCase()}</span>
        <ChevronDown size={14} />
      </button>
      {open && (
        <ul className="picker-menu" role="listbox">
          {languages.map(l => (
            <li key={l.code}>
              <button
                className={`picker-item${l.code === language.code ? ' active' : ''}`}
                onClick={() => { setLang(l.code); setOpen(false); }}
                role="option"
                aria-selected={l.code === language.code}
              >
                <span>{l.flag}</span>
                <span>{l.native}</span>
                <span className="picker-sub">{l.name}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
