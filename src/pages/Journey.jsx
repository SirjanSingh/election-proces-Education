import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, ExternalLink } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import PageHead from '../components/PageHead.jsx';

export default function Journey() {
  const { country, t } = useApp();
  const [step, setStep] = useState(0);
  const steps = country.journey;
  const current = steps[step];

  // Reset step when country changes
  useMemo(() => { setStep(0); }, [country.iso]);

  return (
    <section className="section section-top">
      <div className="container">
        <PageHead
          title={`Your path to the Ballot Box · ${country.flag}`}
          subtitle={`Step-by-step civic guide for ${country.name}.`}
          gradientWord="Ballot Box"
        />

        <div className="country-meta">
          <div className="meta-item"><span>{t('country.system')}</span><strong>{country.system}</strong></div>
          <div className="meta-item"><span>{t('country.age')}</span><strong>{country.suffrageAge}+</strong></div>
          <div className="meta-item"><span>{t('country.body')}</span>
            <a href={country.officialBody.url} target="_blank" rel="noopener noreferrer">
              {country.officialBody.name} <ExternalLink size={12} />
            </a>
          </div>
        </div>

        <div className="journey">
          <div className="journey-progress" role="tablist">
            {steps.map((s, i) => (
              <div key={s.id} className="jp-step">
                <button
                  className={`jp-dot ${i < step ? 'done' : i === step ? 'active' : ''}`}
                  onClick={() => setStep(i)}
                  aria-label={`Step ${i + 1}: ${s.title}`}
                  aria-selected={i === step}
                  role="tab"
                >
                  {i < step ? '✓' : i + 1}
                </button>
                {i < steps.length - 1 && <div className={`jp-line ${i < step ? 'done' : ''}`} />}
              </div>
            ))}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={`${country.iso}-${step}`}
              className="journey-card"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
            >
              <div className="jc-top">
                <div className="jc-phase">Step {step + 1} of {steps.length}</div>
                <div className="jc-title">
                  <div className="jc-icon">{current.icon}</div>
                  <h3>{current.title}</h3>
                </div>
                <p className="jc-desc">{current.desc}</p>
              </div>

              <div className="jc-nav">
                <button
                  className="btn btn-ghost"
                  onClick={() => setStep(s => Math.max(0, s - 1))}
                  disabled={step === 0}
                >
                  <ChevronLeft size={16} /> {t('common.back')}
                </button>
                <button
                  className="btn btn-teal"
                  onClick={() => setStep(s => Math.min(steps.length - 1, s + 1))}
                  disabled={step === steps.length - 1}
                >
                  Next <ChevronRight size={16} />
                </button>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
