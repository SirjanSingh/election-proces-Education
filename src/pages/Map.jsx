import { useState } from 'react';
import { Search, MapPin } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import PageHead from '../components/PageHead.jsx';

// Google Maps Embed (no key required for the basic search embed via maps.google.com)
function buildEmbedUrl(query) {
  return `https://maps.google.com/maps?q=${encodeURIComponent(query)}&t=&z=14&ie=UTF8&iwloc=&output=embed`;
}

export default function MapPage() {
  const { country, t } = useApp();
  const [query, setQuery] = useState(`polling station near ${country.name}`);
  const [embed, setEmbed] = useState(buildEmbedUrl(`polling station ${country.name}`));

  const search = () => {
    if (!query.trim()) return;
    setEmbed(buildEmbedUrl(query));
  };

  return (
    <section className="section section-top">
      <div className="container">
        <PageHead title={t('map.title')} subtitle={t('map.subtitle')} gradientWord="Polling" />

        <div className="map-search">
          <MapPin size={18} className="map-icon" />
          <input
            value={query}
            onChange={e => setQuery(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && search()}
            placeholder={t('map.placeholder')}
            aria-label={t('map.placeholder')}
          />
          <button className="btn btn-primary" onClick={search}>
            <Search size={16} /> {t('map.search')}
          </button>
        </div>

        <div className="map-frame-wrap">
          <iframe
            src={embed}
            title={t('map.title')}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
            className="map-frame"
          />
        </div>

        <p className="map-note">
          🗺️ Powered by Google Maps. Search "polling station + your city" for best results, or query an exact address.
        </p>
      </div>
    </section>
  );
}
