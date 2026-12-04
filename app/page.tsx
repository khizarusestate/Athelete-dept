export default function Home() {
  return (
    <main className="intro">
      <div className="intro-bloom" aria-hidden="true" />
      <div className="intro-stage">
        <h1 className="intro-word" aria-label="Athletic Dept">
          <span className="intro-outline" aria-hidden="true">Athletic Dept</span>
          <span className="intro-fill" aria-hidden="true">Athletic Dept</span>
          <i className="intro-scan intro-scan-a" aria-hidden="true" />
          <i className="intro-scan intro-scan-b" aria-hidden="true" />
        </h1>
        <div className="intro-meta">
          <span className="intro-rule" aria-hidden="true" />
          <p className="intro-tag">Equipment for the obsessed</p>
        </div>
      </div>
      <div className="intro-grain" aria-hidden="true" />
    </main>
  );
}
