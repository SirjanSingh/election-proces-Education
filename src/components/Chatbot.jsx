import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageCircle, X, Send, Loader2, Sparkles } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { askGemini } from '../lib/gemini.js';

export default function Chatbot() {
  const { country, language, t } = useApp();
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState([]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const bottomRef = useRef(null);

  useEffect(() => {
    setMsgs([{ role: 'model', text: t('chat.greet') }]);
  }, [country.iso, language.code]);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [msgs, busy]);

  const system = `You are GlobalVoter, an AI civic coach helping a person who wants to vote in ${country.name}.
Their voting system is ${country.system}. Suffrage age is ${country.suffrageAge}. Official body: ${country.officialBody.name} (${country.officialBody.url}).
Accepted IDs typically include: ${country.documents.join(', ')}.

Rules:
- Reply in ${language.name} (${language.code}). Always.
- Be concise (≤120 words), friendly, and accurate.
- Refuse to discuss topics unrelated to elections, voting, civics, or government formation. If asked, redirect politely.
- Never recommend a party, candidate, or political position. Stay neutral.
- When in doubt about country-specific facts, say so and link the official body URL.
- Use bullet points for steps. Use emoji sparingly.`;

  const send = async (override) => {
    const text = (override ?? input).trim();
    if (!text || busy) return;
    setInput('');
    setError(null);
    const next = [...msgs, { role: 'user', text }];
    setMsgs(next);
    setBusy(true);
    try {
      const history = next.slice(0, -1).filter(m => m.role).map(m => ({
        role: m.role === 'user' ? 'user' : 'model',
        parts: [{ text: m.text }],
      }));
      const reply = await askGemini({ prompt: text, system, history });
      setMsgs(m => [...m, { role: 'model', text: reply }]);
    } catch (e) {
      setError(e.message || t('chat.error'));
      setMsgs(m => [...m, { role: 'model', text: t('chat.error') }]);
    } finally {
      setBusy(false);
    }
  };

  const sugs = [t('chat.suggest1'), t('chat.suggest2'), t('chat.suggest3')];

  return (
    <>
      <motion.button
        className="chat-btn"
        onClick={() => setOpen(o => !o)}
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.94 }}
        aria-label={open ? 'Close chat' : 'Open AI coach'}
      >
        {open ? <X size={22} /> : <MessageCircle size={22} />}
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.div
            className="chat-panel"
            role="dialog"
            aria-label={t('chat.title')}
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.22 }}
          >
            <div className="chat-hd">
              <div className="bot-av"><Sparkles size={18} /></div>
              <div className="chat-hd-text">
                <h4>{t('chat.title')} · {country.flag}</h4>
                <p>{t('chat.subtitle')}</p>
              </div>
              <button className="close-btn" onClick={() => setOpen(false)} aria-label={t('common.close')}><X size={16} /></button>
            </div>

            <div className="chat-msgs" aria-live="polite">
              {msgs.map((m, i) => (
                <div key={i} className={`msg ${m.role === 'user' ? 'user' : 'bot'}`}>
                  {m.text.split('\n').map((line, j) => <div key={j}>{line || ' '}</div>)}
                </div>
              ))}
              {busy && (
                <div className="typing-indicator">
                  <Loader2 size={14} className="spin" /> {t('chat.typing')}
                </div>
              )}
              <div ref={bottomRef} />
            </div>

            <div className="chat-sugs">
              {sugs.map(s => (
                <button key={s} className="sug-btn" onClick={() => send(s)} disabled={busy}>{s}</button>
              ))}
            </div>

            <div className="chat-input-row">
              <input
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && send()}
                placeholder={t('chat.placeholder')}
                aria-label={t('chat.placeholder')}
                disabled={busy}
              />
              <button className="send-btn" onClick={() => send()} disabled={busy || !input.trim()} aria-label={t('common.send')}>
                <Send size={16} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
