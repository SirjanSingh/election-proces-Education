export default function PageHead({ title, subtitle, gradientWord }) {
  let titleNode = title;
  if (gradientWord && title.includes(gradientWord)) {
    const parts = title.split(gradientWord);
    titleNode = <>{parts[0]}<span className="gradient-text">{gradientWord}</span>{parts[1]}</>;
  }
  return (
    <div className="sec-head">
      <h2>{titleNode}</h2>
      {subtitle && <p>{subtitle}</p>}
    </div>
  );
}
