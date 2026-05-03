import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Loader2, RotateCcw, Trophy } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { askGeminiJson } from '../lib/gemini.js';
import PageHead from '../components/PageHead.jsx';

export default function Quiz() {
  const { country, language, t } = useApp();
  const [questions, setQuestions] = useState(null);
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const start = async () => {
    setLoading(true); setError(null); setQuestions(null); setDone(false); setIdx(0); setScore(0); setPicked(null);
    try {
      const prompt = `Write 5 multiple-choice trivia questions about the election process in ${country.name}.
Voting system: ${country.system}. Suffrage age: ${country.suffrageAge}.

Return JSON array, each item shaped exactly:
{ "q": "question text in ${language.name}", "options": ["A","B","C","D"], "correct": 0, "explain": "1-sentence explanation in ${language.name}" }

"correct" is the 0-based index. Mix easy and harder. Be factually accurate, neutral, no party references.`;
      const data = await askGeminiJson({ prompt, model: 'gemini-2.5-flash' });
      const arr = Array.isArray(data) ? data : (data.questions || []);
      if (!arr.length) throw new Error('No questions returned');
      setQuestions(arr.slice(0, 5));
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const pick = (i) => {
    if (picked !== null) return;
    setPicked(i);
    if (i === questions[idx].correct) setScore(s => s + 1);
  };

  const next = () => {
    if (idx + 1 < questions.length) {
      setIdx(idx + 1); setPicked(null);
    } else {
      setDone(true);
    }
  };

  return (
    <section className="section section-top">
      <div className="container">
        <PageHead title={t('quiz.title')} subtitle={t('quiz.subtitle')} gradientWord="Quiz" />

        {!questions && !loading && (
          <div className="quiz-start">
            <p>Country: <strong>{country.flag} {country.name}</strong></p>
            <button className="btn btn-primary" onClick={start}>{t('quiz.start')}</button>
          </div>
        )}

        {loading && <div className="loading-block"><Loader2 size={28} className="spin" /><p>{t('quiz.loading')}</p></div>}
        {error && <div className="error-box">⚠️ {error}</div>}

        {questions && !done && (
          <AnimatePresence mode="wait">
            <motion.div
              key={idx}
              className="quiz-card"
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -30 }}
              transition={{ duration: 0.3 }}
            >
              <div className="quiz-meta">Question {idx + 1} / {questions.length} · Score {score}</div>
              <h3 className="quiz-q">{questions[idx].q}</h3>
              <div className="quiz-opts">
                {questions[idx].options.map((opt, i) => {
                  const isCorrect = i === questions[idx].correct;
                  const isPicked = picked === i;
                  let cls = 'quiz-opt';
                  if (picked !== null) {
                    if (isCorrect) cls += ' correct';
                    else if (isPicked) cls += ' wrong';
                  }
                  return (
                    <button key={i} className={cls} onClick={() => pick(i)} disabled={picked !== null}>
                      <span className="quiz-letter">{String.fromCharCode(65 + i)}</span>
                      <span>{opt}</span>
                    </button>
                  );
                })}
              </div>
              {picked !== null && (
                <motion.div className="quiz-explain" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                  💡 {questions[idx].explain}
                </motion.div>
              )}
              {picked !== null && (
                <button className="btn btn-teal" onClick={next}>
                  {idx + 1 < questions.length ? t('quiz.next') : t('quiz.finish')}
                </button>
              )}
            </motion.div>
          </AnimatePresence>
        )}

        {done && (
          <motion.div className="quiz-result" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}>
            <Trophy size={48} />
            <h2>{t('quiz.score', { score, total: questions.length })}</h2>
            <button className="btn btn-primary" onClick={start}><RotateCcw size={16} /> {t('quiz.again')}</button>
          </motion.div>
        )}
      </div>
    </section>
  );
}
