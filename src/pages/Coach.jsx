import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Loader2, CheckCircle2 } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { askGeminiJson } from '../lib/gemini.js';
import PageHead from '../components/PageHead.jsx';

const SITUATIONS = [
  { id: 'first', key: 'coach.opt.first' },
  { id: 'expat', key: 'coach.opt.expat' },
  { id: 'returning', key: 'coach.opt.returning' },
  { id: 'diaspora', key: 'coach.opt.diaspora' },
];

export default function Coach() {
  const { country, language, t } = useApp();
  const [situation, setSituation] = useState('first');
  const [concerns, setConcerns] = useState('');
  const [path, setPath] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const generate = async () => {
    setLoading(true);
    setError(null);
    setPath(null);
    try {
      const sit = t(SITUATIONS.find(s => s.id === situation).key);
      const prompt = `Generate a personalized civic action checklist for someone in ${country.name} who is "${sit}".
${concerns ? `Their concerns: ${concerns}` : ''}

Voting system: ${country.system}. Suffrage age: ${country.suffrageAge}.
Official body: ${country.officialBody.name} (${country.officialBody.url}).
Registration portal: ${country.registrationPortal}.

Return JSON with this exact shape:
{
  "summary": "1-2 sentence personalized intro in ${language.name}",
  "steps": [
    { "title": "short title", "detail": "1-2 sentences in ${language.name}", "deadline": "when (optional)", "link": "official URL (optional)" }
  ],
  "tip": "one extra encouraging tip in ${language.name}"
}

Produce 5-7 steps. All text in ${language.name}. Be accurate, specific to ${country.name}, and politically neutral.`;

      const data = await askGeminiJson({ prompt, model: 'gemini-2.5-flash' });
      setPath(data);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="section section-top">
      <div className="container">
        <PageHead title={t('coach.title')} subtitle={t('coach.subtitle')} gradientWord="Path" />

        <div className="coach-form">
          <div className="form-row">
            <label className="form-label">{t('coach.q.situation')}</label>
            <div className="opt-grid">
              {SITUATIONS.map(s => (
                <button
                  key={s.id}
                  className={`opt-chip${situation === s.id ? ' active' : ''}`}
                  onClick={() => setSituation(s.id)}
                  aria-pressed={situation === s.id}
                >
                  {t(s.key)}
                </button>
              ))}
            </div>
          </div>

          <div className="form-row">
            <label className="form-label" htmlFor="concerns">{t('coach.q.concerns')}</label>
            <textarea
              id="concerns"
              value={concerns}
              onChange={e => setConcerns(e.target.value)}
              placeholder={t('coach.concerns.placeholder')}
              rows={3}
              maxLength={500}
            />
          </div>

          <button className="btn btn-primary" onClick={generate} disabled={loading}>
            {loading ? <><Loader2 size={16} className="spin" /> {t('coach.loading')}</> : <><Sparkles size={16} /> {t('coach.cta')}</>}
          </button>
        </div>

        {error && <div className="error-box">⚠️ {error}</div>}

        <AnimatePresence>
          {path && (
            <motion.div
              className="coach-result"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
            >
              <div className="coach-summary">{path.summary}</div>
              <ol className="coach-steps">
                {path.steps?.map((s, i) => (
                  <motion.li
                    key={i}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.08 }}
                  >
                    <div className="coach-step-num"><CheckCircle2 size={18} /></div>
                    <div>
                      <h4>{s.title}</h4>
                      <p>{s.detail}</p>
                      {s.deadline && <span className="coach-deadline">⏰ {s.deadline}</span>}
                      {s.link && <a href={s.link} target="_blank" rel="noopener noreferrer" className="coach-link">{s.link}</a>}
                    </div>
                  </motion.li>
                ))}
              </ol>
              {path.tip && <div className="coach-tip">💡 {path.tip}</div>}
            </motion.div>
          )}
        </AnimatePresence>

        {!path && !loading && !error && <div className="empty-state">{t('coach.empty')}</div>}
      </div>
    </section>
  );
}
