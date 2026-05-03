import { useApp } from '../context/AppContext.jsx';
import PageHead from '../components/PageHead.jsx';

export default function Compare() {
  const { countries, t } = useApp();

  return (
    <section className="section section-top">
      <div className="container">
        <PageHead title={t('cmp.title')} subtitle={t('cmp.subtitle')} gradientWord="Compare" />

        <div className="cmp-table-wrap">
          <table className="cmp-table">
            <thead>
              <tr>
                <th>Country</th>
                <th>System</th>
                <th>Age</th>
                <th>Machine</th>
                <th>Turnout</th>
                <th>Next Election</th>
              </tr>
            </thead>
            <tbody>
              {countries.map(c => (
                <tr key={c.iso}>
                  <td><span className="cmp-flag">{c.flag}</span> {c.name}</td>
                  <td>{c.system}</td>
                  <td>{c.suffrageAge}+</td>
                  <td>{c.machine}</td>
                  <td><strong>{c.turnout2024}%</strong></td>
                  <td>
                    {new Date(c.nextElection.date).toLocaleDateString(undefined, { month: 'short', year: 'numeric' })}
                    <br /><small>{c.nextElection.type}</small>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
