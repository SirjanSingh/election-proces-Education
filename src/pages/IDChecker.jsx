import { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { Upload, ScanLine, Loader2, ShieldAlert } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { askGemini } from '../lib/gemini.js';
import PageHead from '../components/PageHead.jsx';

const MAX_BYTES = 4 * 1024 * 1024; // 4 MB

export default function IDChecker() {
  const { country, language, t } = useApp();
  const [preview, setPreview] = useState(null);
  const [base64, setBase64] = useState(null);
  const [mime, setMime] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const inputRef = useRef(null);

  const onFile = (file) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) { setError('Please choose an image file.'); return; }
    if (file.size > MAX_BYTES) { setError('Image must be under 4 MB.'); return; }
    setError(null);
    setAnalysis(null);
    setMime(file.type);
    const reader = new FileReader();
    reader.onload = (e) => {
      const url = e.target.result;
      setPreview(url);
      setBase64(url.split(',')[1]);
    };
    reader.readAsDataURL(file);
  };

  const analyze = async () => {
    if (!base64) return;
    setLoading(true);
    setError(null);
    try {
      const prompt = `You are a civic education assistant. Look at the uploaded image (which the user says is an ID document) and:

1. Identify what kind of document it appears to be (e.g., passport, driver licence, voter ID). Do NOT read or extract personal data — do not output names, numbers, dates of birth, or addresses.
2. Explain whether this type of document is typically accepted as voter ID in ${country.name}. Accepted documents in ${country.name} include: ${country.documents.join(', ')}.
3. Give 2-3 tips for the voter (e.g., bring backup ID, check expiry).
4. Be honest: if the image is not an ID document, or unclear, say so.

Reply in ${language.name}. Use this exact structure with markdown headers:
### Document type
…
### Accepted in ${country.name}?
…
### Tips
- …
- …

Keep it under 180 words. Stay neutral and educational.`;

      const result = await askGemini({ prompt, image: base64, mimeType: mime, model: 'gemini-2.5-flash' });
      setAnalysis(result);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setPreview(null); setBase64(null); setAnalysis(null); setError(null);
  };

  return (
    <section className="section section-top">
      <div className="container">
        <PageHead title={t('id.title')} subtitle={t('id.subtitle')} gradientWord="Checker" />

        <div className="privacy-banner">
          <ShieldAlert size={16} /> {t('id.privacy')}
        </div>

        <div className="id-grid">
          <div className="id-upload">
            <input
              ref={inputRef}
              type="file"
              accept="image/*"
              onChange={e => onFile(e.target.files?.[0])}
              style={{ display: 'none' }}
              aria-label={t('id.upload')}
            />
            {preview ? (
              <motion.div className="id-preview" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <img src={preview} alt="Uploaded ID preview" />
                <button className="btn btn-ghost" onClick={reset}>Choose another</button>
              </motion.div>
            ) : (
              <button className="id-drop" onClick={() => inputRef.current?.click()}>
                <Upload size={32} />
                <span>{t('id.upload')}</span>
                <small>JPG/PNG · max 4 MB</small>
              </button>
            )}

            {preview && !analysis && (
              <button className="btn btn-primary" onClick={analyze} disabled={loading}>
                {loading
                  ? <><Loader2 size={16} className="spin" /> {t('id.loading')}</>
                  : <><ScanLine size={16} /> {t('id.analyze')}</>}
              </button>
            )}
          </div>

          <div className="id-result">
            {error && <div className="error-box">⚠️ {error}</div>}
            {!analysis && !loading && !error && <div className="empty-state">Your analysis will appear here.</div>}
            {loading && <div className="loading-block"><Loader2 className="spin" size={24} /><p>{t('id.loading')}</p></div>}
            {analysis && (
              <motion.div
                className="id-analysis"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                dangerouslySetInnerHTML={{ __html: renderMarkdown(analysis) }}
              />
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

// Tiny safe-ish markdown renderer (headers, bullets, bold). No HTML passthrough.
function renderMarkdown(text) {
  const escape = (s) => s.replace(/[&<>"']/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
  const lines = escape(text).split('\n');
  let html = '';
  let inList = false;
  for (const line of lines) {
    if (/^### /.test(line)) {
      if (inList) { html += '</ul>'; inList = false; }
      html += `<h4>${line.slice(4)}</h4>`;
    } else if (/^[-*] /.test(line)) {
      if (!inList) { html += '<ul>'; inList = true; }
      html += `<li>${line.slice(2)}</li>`;
    } else if (line.trim() === '') {
      if (inList) { html += '</ul>'; inList = false; }
    } else {
      if (inList) { html += '</ul>'; inList = false; }
      html += `<p>${line.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')}</p>`;
    }
  }
  if (inList) html += '</ul>';
  return html;
}
