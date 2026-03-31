export function ProgressPanel(): JSX.Element {
  return (
    <section className="card">
      <p className="eyebrow">Progress Snapshot</p>
      <h3>Demo Student</h3>
      <div className="progress-grid">
        <div>
          <span className="label">Goal</span>
          <p>Build algebra confidence</p>
        </div>
        <div>
          <span className="label">Level</span>
          <p>Beginner</p>
        </div>
        <div>
          <span className="label">Preferred style</span>
          <p>Mixed</p>
        </div>
      </div>
    </section>
  );
}

