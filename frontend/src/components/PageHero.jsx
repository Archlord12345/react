export function PageHero({ title, subtitle, chips = [] }) {
  return (
    <header className="page-header programmes-hero">
      <div className="container">
        <h1 className="display-4 fw-bold">{title}</h1>
        {subtitle && <p className="lead">{subtitle}</p>}
        {chips.length > 0 && (
          <div className="programmes-hero-meta">
            {chips.map((chip, index) => (
              <span className="hero-chip" key={`${chip}-${index}`}>
                {chip}
              </span>
            ))}
          </div>
        )}
      </div>
    </header>
  );
}
