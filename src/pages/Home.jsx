import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { MessageCircle, ScanLine, Languages, Sparkles, Globe2, CalendarDays, MapPin, ArrowRight } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';

const FEATURES = [
  { key: 1, to: '/coach', Icon: Sparkles, color: 'gold' },
  { key: 2, to: '/id', Icon: ScanLine, color: 'teal' },
  { key: 3, to: '/', Icon: Languages, color: 'amber' },
  { key: 4, to: '/coach', Icon: MessageCircle, color: 'teal' },
  { key: 5, to: '/compare', Icon: Globe2, color: 'gold' },
  { key: 6, to: '/calendar', Icon: CalendarDays, color: 'amber' },
];

export default function Home() {
  const { t, country } = useApp();

  return (
    <>
      <section className="hero" id="hero">
        <motion.div className="hero-badge" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
          <span className="badge-dot" />
          <span className="shiny">✨ {t('home.heroBadge')}</span>
        </motion.div>
        <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1, duration: 0.7 }}>
          {t('home.heroLine1')}<br />
          <span className="gradient-text">{t('home.heroLine2')}</span><br />
          {t('home.heroLine3')}
        </motion.h1>
        <motion.p className="hero-sub" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4, duration: 0.7 }}>
          {t('home.heroSub')}
        </motion.p>
        <motion.div className="hero-btns" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6, duration: 0.7 }}>
          <Link to="/journey" className="btn btn-primary">🗺️ {t('home.cta.start')}</Link>
          <Link to="/coach" className="btn btn-teal"><Sparkles size={16} /> {t('home.cta.coach')}</Link>
        </motion.div>

        <motion.div className="hero-country" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8 }}>
          <span>Currently exploring</span>
          <span className="hero-country-flag">{country.flag} {country.name}</span>
        </motion.div>
      </section>

      <section className="section" id="features">
        <div className="container">
          <div className="sec-head">
            <h2>Six AI-powered <span className="gradient-text">features</span></h2>
            <p>Every one runs on Google Gemini — chat, vision, translation, structured generation.</p>
          </div>
          <div className="feat-grid">
            {FEATURES.map(({ key, to, Icon, color }, i) => (
              <motion.div
                key={key}
                className={`feat-card feat-${color}`}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-50px' }}
                transition={{ delay: i * 0.06, duration: 0.5 }}
              >
                <div className="feat-icon"><Icon size={22} /></div>
                <h3>{t(`home.feat${key}.title`)}</h3>
                <p>{t(`home.feat${key}.desc`)}</p>
                <Link to={to} className="feat-link">Explore <ArrowRight size={14} /></Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="section" id="cta-bottom">
        <div className="container">
          <div className="cta-card">
            <h3>Ready to vote with confidence?</h3>
            <p>Pick your country and let Gemini guide you step-by-step.</p>
            <div className="hero-btns">
              <Link to="/journey" className="btn btn-primary">{t('home.cta.start')}</Link>
              <Link to="/map" className="btn btn-teal"><MapPin size={16} /> Find a polling place</Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
